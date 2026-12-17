import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFRef,
  PDFStream,
  PDFNull,
  type PDFObject
} from 'pdf-lib';
import { COMPRESSION_LEVELS, MEANINGFUL_SAVING, compressionVerdict, imageShare, type CompressionLevel, type CompressionVerdict } from './compressLevels.ts';

export { COMPRESSION_LEVELS, MEANINGFUL_SAVING, compressionVerdict, imageShare, type CompressionLevel, type CompressionVerdict };

/**
 * Browser-side PDF compression.
 *
 * Most of the weight in a large PDF is usually scanned or photographed pages:
 * full-resolution JPEG or raw images. This module finds those images,
 * re-encodes them as JPEG at a lower resolution, and swaps them in place.
 * Text, fonts and vector drawings are left as they are, so a PDF that is
 * mostly text cannot shrink much, and the caller is told so honestly.
 *
 * The actual pixel work (decode, resize, JPEG encode) is injected as an
 * `ImageReencoder`, so the PDF logic can be tested in Node and the browser
 * version can use a canvas.
 */

/** A replacement only counts when it is at least this much smaller than the original image. */
const MIN_IMAGE_SAVING = 0.9;

export type SourceImage =
  | { kind: 'jpeg'; bytes: Uint8Array; width: number; height: number; components: 1 | 3 }
  | { kind: 'raw'; pixels: Uint8Array; width: number; height: number; components: 1 | 3 };

export interface ReencodeTarget {
  width: number;
  height: number;
  quality: number;
}

/** Returns RGB JPEG bytes at exactly target.width × target.height, or null if the image cannot be decoded. */
export type ImageReencoder = (image: SourceImage, target: ReencodeTarget) => Promise<Uint8Array | null>;

/** Decompresses zlib (PDF FlateDecode) data. */
export type Inflater = (data: Uint8Array) => Promise<Uint8Array>;
export type Deflater = (data: Uint8Array) => Promise<Uint8Array>;

export type SkipReason = 'unsupported-color' | 'unsupported-format' | 'mask' | 'already-small' | 'decode-failed' | 'no-saving';

export interface CompressionResult {
  output: Uint8Array;
  originalBytes: number;
  outputBytes: number;
  imagesFound: number;
  imagesCompressed: number;
  skipped: Partial<Record<SkipReason, number>>;
  /** Total bytes of image data in the source, to tell "mostly text" files apart. */
  imageBytesBefore: number;
  imageBytesAfter: number;
  streamsDeflated: number;
}

export interface CompressionSettings {
  dpi: number;
  quality: number;
}

export interface CompressOptions {
  settings: CompressionSettings;
  reencode: ImageReencoder;
  inflate: Inflater;
  deflate?: Deflater;
  onProgress?: (done: number, total: number) => void;
}

const name = (value: string) => PDFName.of(value);

const lookupName = (dict: PDFDict, key: string): string | undefined => {
  const value = dict.lookup(name(key));
  return value instanceof PDFName ? value.asString().slice(1) : undefined;
};

const lookupNumber = (dict: PDFDict, key: string): number | undefined => {
  const value = dict.lookup(name(key));
  return value instanceof PDFNumber ? value.asNumber() : undefined;
};

/** Filters as a list of names, or null when the entry is malformed. */
const isWhite = (c: number) => c === 0x20 || c === 0x0a || c === 0x0d || c === 0x09 || c === 0x0c || c === 0x00;

/** Decodes an ASCII85Decode layer (the text wrapper some PDF writers put around images). */
export const ascii85Decode = (data: Uint8Array): Uint8Array => {
  const out: number[] = [];
  let group: number[] = [];
  let i = 0;
  if (data[0] === 0x3c && data[1] === 0x7e) i = 2; // optional <~
  for (; i < data.length; i++) {
    const c = data[i];
    if (isWhite(c)) continue;
    if (c === 0x7e) break; // ~> ends the data
    if (c === 0x7a && group.length === 0) { out.push(0, 0, 0, 0); continue; }
    if (c < 0x21 || c > 0x75) throw new Error('Invalid ASCII85 data');
    group.push(c - 33);
    if (group.length === 5) {
      let value = 0;
      for (const digit of group) value = value * 85 + digit;
      out.push((value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff);
      group = [];
    }
  }
  if (group.length > 0) {
    const count = group.length - 1;
    while (group.length < 5) group.push(84);
    let value = 0;
    for (const digit of group) value = value * 85 + digit;
    const bytes = [(value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff];
    out.push(...bytes.slice(0, count));
  }
  return Uint8Array.from(out);
};

/** Decodes an ASCIIHexDecode layer. */
export const asciiHexDecode = (data: Uint8Array): Uint8Array => {
  const out: number[] = [];
  let high = -1;
  for (const c of data) {
    if (isWhite(c)) continue;
    if (c === 0x3e) break; // > ends the data
    const digit = c >= 0x30 && c <= 0x39 ? c - 0x30 : c >= 0x41 && c <= 0x46 ? c - 55 : c >= 0x61 && c <= 0x66 ? c - 87 : -1;
    if (digit < 0) throw new Error('Invalid ASCIIHex data');
    if (high < 0) high = digit; else { out.push(high * 16 + digit); high = -1; }
  }
  if (high >= 0) out.push(high * 16);
  return Uint8Array.from(out);
};

const TEXT_LAYERS: Record<string, (data: Uint8Array) => Uint8Array> = {
  ASCII85Decode: ascii85Decode,
  A85: ascii85Decode,
  ASCIIHexDecode: asciiHexDecode,
  AHx: asciiHexDecode
};

const filtersOf = (dict: PDFDict): string[] | null => {
  const filter = dict.lookup(name('Filter'));
  if (filter === undefined) return [];
  if (filter instanceof PDFName) return [filter.asString().slice(1)];
  if (filter instanceof PDFArray) {
    const names: string[] = [];
    for (let i = 0; i < filter.size(); i++) {
      const item = filter.lookup(i);
      if (!(item instanceof PDFName)) return null;
      names.push(item.asString().slice(1));
    }
    return names;
  }
  return null;
};

/** Number of colour components when the colour space is one we can re-encode as RGB or grey. */
export const colorComponents = (doc: PDFDocument, colorSpace: PDFObject | undefined): 1 | 3 | null => {
  const resolved = colorSpace instanceof PDFRef ? doc.context.lookup(colorSpace) : colorSpace;
  if (resolved instanceof PDFName) {
    const value = resolved.asString();
    if (value === '/DeviceRGB' || value === '/CalRGB') return 3;
    if (value === '/DeviceGray' || value === '/CalGray') return 1;
    return null;
  }
  if (resolved instanceof PDFArray && resolved.size() >= 2) {
    const family = resolved.lookup(0);
    if (!(family instanceof PDFName)) return null;
    const kind = family.asString();
    if (kind === '/CalRGB') return 3;
    if (kind === '/CalGray') return 1;
    if (kind === '/ICCBased') {
      const profile = resolved.lookup(1);
      const components = profile instanceof PDFStream ? lookupNumber(profile.dict, 'N') : undefined;
      return components === 3 ? 3 : components === 1 ? 1 : null;
    }
  }
  return null;
};

/** Undo PNG row predictors (DecodeParms /Predictor >= 10) on 8-bit samples. */
export const unpredictPng = (data: Uint8Array, width: number, components: number): Uint8Array => {
  const rowBytes = width * components;
  const rows = Math.floor(data.length / (rowBytes + 1));
  const out = new Uint8Array(rows * rowBytes);
  for (let row = 0; row < rows; row++) {
    const type = data[row * (rowBytes + 1)];
    const src = row * (rowBytes + 1) + 1;
    const dst = row * rowBytes;
    for (let i = 0; i < rowBytes; i++) {
      const raw = data[src + i];
      const left = i >= components ? out[dst + i - components] : 0;
      const up = row > 0 ? out[dst - rowBytes + i] : 0;
      const upLeft = row > 0 && i >= components ? out[dst - rowBytes + i - components] : 0;
      let value: number;
      switch (type) {
        case 1: value = raw + left; break;
        case 2: value = raw + up; break;
        case 3: value = raw + ((left + up) >> 1); break;
        case 4: {
          const p = left + up - upLeft;
          const pa = Math.abs(p - left);
          const pb = Math.abs(p - up);
          const pc = Math.abs(p - upLeft);
          value = raw + (pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft);
          break;
        }
        default: value = raw;
      }
      out[dst + i] = value & 0xff;
    }
  }
  return out;
};

/** Largest page side (in points) that each image is drawn on, found through page and form resources. */
const imagePageSides = (doc: PDFDocument): Map<string, number> => {
  const sides = new Map<string, number>();
  const visit = (resources: PDFDict | undefined, side: number, seen: Set<string>) => {
    const xobjects = resources?.lookup(name('XObject'));
    if (!(xobjects instanceof PDFDict)) return;
    for (const [, value] of xobjects.entries()) {
      if (!(value instanceof PDFRef)) continue;
      const key = value.toString();
      if (seen.has(key)) continue;
      seen.add(key);
      const object = doc.context.lookup(value);
      if (!(object instanceof PDFStream)) continue;
      const subtype = lookupName(object.dict, 'Subtype');
      if (subtype === 'Image') sides.set(key, Math.max(sides.get(key) ?? 0, side));
      if (subtype === 'Form') {
        const formResources = object.dict.lookup(name('Resources'));
        visit(formResources instanceof PDFDict ? formResources : undefined, side, seen);
      }
    }
  };
  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    visit(page.node.Resources(), Math.max(width, height), new Set());
  }
  return sides;
};

/** Target size that keeps the aspect ratio and caps the longest side at `dpi` across `pageSide` points. */
export const targetSize = (width: number, height: number, pageSide: number, dpi: number) => {
  const maxSide = Math.max(1, Math.round((pageSide / 72) * dpi));
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
};

interface Candidate {
  ref: PDFRef;
  stream: PDFRawStream;
  image: () => Promise<SourceImage | null>;
  width: number;
  height: number;
  components: 1 | 3;
}

const bump = (skipped: CompressionResult['skipped'], reason: SkipReason) => {
  skipped[reason] = (skipped[reason] ?? 0) + 1;
};

export const compressPdf = async (data: Uint8Array, options: CompressOptions): Promise<CompressionResult> => {
  const { dpi, quality } = options.settings;
  // updateMetadata: false keeps the author's Producer and dates untouched.
  const doc = await PDFDocument.load(data, { updateMetadata: false });
  const sides = imagePageSides(doc);
  const fallbackSide = Math.max(612, ...doc.getPages().map((page) => Math.max(page.getWidth(), page.getHeight())));

  const masks = new Set<string>();
  const images: { ref: PDFRef; stream: PDFRawStream }[] = [];
  for (const [ref, object] of doc.context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFRawStream)) continue;
    if (lookupName(object.dict, 'Subtype') !== 'Image') continue;
    images.push({ ref, stream: object });
    for (const key of ['SMask', 'Mask']) {
      const mask = object.dict.get(name(key));
      if (mask instanceof PDFRef) masks.add(mask.toString());
    }
  }

  const skipped: CompressionResult['skipped'] = {};
  const candidates: Candidate[] = [];
  let imageBytesBefore = 0;
  let imagesFound = 0;

  for (const { ref, stream } of images) {
    // Soft masks and stencil masks hold transparency, not pictures; they stay exact.
    if (masks.has(ref.toString())) continue;
    imagesFound++;
    const dict = stream.dict;
    const contents = stream.getContents();
    imageBytesBefore += contents.length;
    const width = lookupNumber(dict, 'Width') ?? 0;
    const height = lookupNumber(dict, 'Height') ?? 0;
    const bpc = lookupNumber(dict, 'BitsPerComponent');
    const imageMask = dict.lookup(name('ImageMask'));
    if (imageMask !== undefined && imageMask.toString() === 'true') { bump(skipped, 'mask'); continue; }
    if (dict.lookup(name('Mask')) instanceof PDFArray || dict.has(name('Decode'))) { bump(skipped, 'mask'); continue; }
    const components = colorComponents(doc, dict.get(name('ColorSpace')));
    if (!components || bpc !== 8 || width < 1 || height < 1) { bump(skipped, 'unsupported-color'); continue; }
    if (contents.length < 20 * 1024) { bump(skipped, 'already-small'); continue; }

    const allFilters = filtersOf(dict);
    const allParms = dict.lookup(name('DecodeParms'));
    const parmsAt = (index: number) => (allParms instanceof PDFArray ? allParms.lookup(index) : index === 0 ? allParms : undefined);
    // Text wrappers such as ASCII85 carry no image data of their own; peel them off first.
    let layers = 0;
    while (allFilters && layers < allFilters.length && TEXT_LAYERS[allFilters[layers]]) layers++;
    const textLayers = allFilters ? allFilters.slice(0, layers) : [];
    const filters = allFilters ? allFilters.slice(layers) : null;
    const parmsList = allFilters ? allFilters.map((_, index) => parmsAt(index)) : [];
    const hasParms = (value: unknown) => value !== undefined && value !== PDFNull;
    if (parmsList.slice(0, layers).some(hasParms)) { bump(skipped, 'unsupported-format'); continue; }
    const parmsRaw = layers < parmsList.length ? parmsList[layers] : undefined;
    const parms = hasParms(parmsRaw) ? parmsRaw : undefined;
    const unwrap = () => textLayers.reduce((bytes, layer) => TEXT_LAYERS[layer](bytes), contents);
    if (filters && filters.length === 1 && filters[0] === 'DCTDecode') {
      if (parms !== undefined) { bump(skipped, 'unsupported-format'); continue; }
      candidates.push({
        ref, stream, width, height, components,
        image: async () => ({ kind: 'jpeg', bytes: unwrap(), width, height, components })
      });
      continue;
    }
    if (filters && (filters.length === 0 || (filters.length === 1 && filters[0] === 'FlateDecode'))) {
      const parmsDict = parms;
      const predictor = parmsDict instanceof PDFDict ? lookupNumber(parmsDict, 'Predictor') ?? 1 : 1;
      if (predictor !== 1 && predictor < 10) { bump(skipped, 'unsupported-format'); continue; }
      if (parmsDict instanceof PDFDict && predictor >= 10) {
        const colors = lookupNumber(parmsDict, 'Colors') ?? 1;
        const columns = lookupNumber(parmsDict, 'Columns') ?? 1;
        const bits = lookupNumber(parmsDict, 'BitsPerComponent') ?? 8;
        if (colors !== components || columns !== width || bits !== 8) { bump(skipped, 'unsupported-format'); continue; }
      }
      candidates.push({
        ref, stream, width, height, components,
        image: async () => {
          const unwrapped = unwrap();
          const inflated = filters.length === 0 ? unwrapped : await options.inflate(unwrapped);
          const pixels = predictor >= 10 ? unpredictPng(inflated, width, components) : inflated;
          if (pixels.length < width * height * components) return null;
          return { kind: 'raw', pixels, width, height, components };
        }
      });
      continue;
    }
    bump(skipped, 'unsupported-format');
  }

  let imagesCompressed = 0;
  let imageBytesAfter = imageBytesBefore;
  for (let index = 0; index < candidates.length; index++) {
    options.onProgress?.(index, candidates.length);
    const candidate = candidates[index];
    const side = sides.get(candidate.ref.toString()) ?? fallbackSide;
    const size = targetSize(candidate.width, candidate.height, side, dpi);
    const original = candidate.stream.getContents();
    let encoded: Uint8Array | null;
    try {
      const source = await candidate.image();
      encoded = source ? await options.reencode(source, { ...size, quality }) : null;
    } catch {
      encoded = null;
    }
    if (!encoded) { bump(skipped, 'decode-failed'); continue; }
    if (encoded.length >= original.length * MIN_IMAGE_SAVING) { bump(skipped, 'no-saving'); continue; }

    const dict = candidate.stream.dict.clone(doc.context);
    dict.set(name('Filter'), name('DCTDecode'));
    dict.delete(name('DecodeParms'));
    dict.set(name('Width'), PDFNumber.of(size.width));
    dict.set(name('Height'), PDFNumber.of(size.height));
    dict.set(name('BitsPerComponent'), PDFNumber.of(8));
    // The encoder always writes three-channel JPEG; grey sources need an RGB colour space.
    if (candidate.components === 1) dict.set(name('ColorSpace'), name('DeviceRGB'));
    doc.context.assign(candidate.ref, PDFRawStream.of(dict, encoded));
    imagesCompressed++;
    imageBytesAfter += encoded.length - original.length;
  }
  options.onProgress?.(candidates.length, candidates.length);

  // Lossless pass: compress large streams that were stored without any filter.
  let streamsDeflated = 0;
  if (options.deflate) {
    for (const [ref, object] of doc.context.enumerateIndirectObjects()) {
      if (!(object instanceof PDFRawStream)) continue;
      const dict = object.dict;
      if (dict.has(name('Filter')) || lookupName(dict, 'Type') === 'Metadata' || lookupName(dict, 'Type') === 'XRef') continue;
      const contents = object.getContents();
      if (contents.length < 1024) continue;
      const packed = await options.deflate(contents);
      if (packed.length >= contents.length * MIN_IMAGE_SAVING) continue;
      const next = dict.clone(doc.context);
      next.set(name('Filter'), name('FlateDecode'));
      doc.context.assign(ref, PDFRawStream.of(next, packed));
      streamsDeflated++;
    }
  }

  const output = await doc.save({ useObjectStreams: true });
  return {
    output,
    originalBytes: data.length,
    outputBytes: output.length,
    imagesFound,
    imagesCompressed,
    skipped,
    imageBytesBefore,
    imageBytesAfter,
    streamsDeflated
  };
};

/**
 * Settings tried, mildest first, when aiming at a target file size. Each step
 * lowers resolution or JPEG quality a little, so the first one that fits keeps
 * the most detail.
 */
export const TARGET_LADDER: CompressionSettings[] = [
  { dpi: 200, quality: 0.8 },
  { dpi: 150, quality: 0.72 },
  { dpi: 150, quality: 0.6 },
  { dpi: 120, quality: 0.6 },
  { dpi: 100, quality: 0.55 },
  { dpi: 90, quality: 0.5 },
  { dpi: 72, quality: 0.45 },
  { dpi: 60, quality: 0.4 }
];

export interface TargetResult extends CompressionResult {
  reached: boolean;
  settings: CompressionSettings;
}

/**
 * Finds the mildest setting whose output fits under `targetBytes`. When none
 * fits, returns the smallest output found with reached = false, so the page
 * can say plainly that the target was not met.
 */
export const compressToTarget = async (
  data: Uint8Array,
  targetBytes: number,
  options: Omit<CompressOptions, 'settings'> & { onStep?: (step: number, total: number) => void }
): Promise<TargetResult> => {
  const run = async (index: number) => {
    options.onStep?.(index, TARGET_LADDER.length);
    const result = await compressPdf(data, { ...options, settings: TARGET_LADDER[index] });
    return { ...result, settings: TARGET_LADDER[index] };
  };
  // Start in the middle of the ladder; most scans fit there, and it halves the passes.
  const start = 1;
  let best = await run(start);
  if (best.outputBytes <= targetBytes) {
    const milder = await run(0);
    return milder.outputBytes <= targetBytes ? { ...milder, reached: true } : { ...best, reached: true };
  }
  // With no images to work on, stronger settings cannot help.
  if (best.imagesCompressed === 0 && best.imagesFound === 0) return { ...best, reached: false };
  for (let index = start + 1; index < TARGET_LADDER.length; index++) {
    const next = await run(index);
    if (next.outputBytes < best.outputBytes) best = next;
    if (next.outputBytes <= targetBytes) return { ...next, reached: true };
  }
  return { ...best, reached: false };
};
