import assert from 'node:assert/strict';
import test from 'node:test';
import { deflateSync, inflateSync } from 'node:zlib';
import { PDFArray, PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFRef, StandardFonts } from 'pdf-lib';
import {
  compressPdf,
  compressToTarget,
  compressionVerdict,
  targetSize,
  unpredictPng,
  type ImageReencoder,
  type ReencodeTarget
} from '../src/lib/compressPdf.ts';

const inflate = async (data: Uint8Array) => new Uint8Array(inflateSync(data));
const deflate = async (data: Uint8Array) => new Uint8Array(deflateSync(data));

/** Stands in for the canvas: output size grows with pixel count and quality, like a real JPEG. */
const calls: ReencodeTarget[] = [];
const fakeReencode: ImageReencoder = async (_image, target) => {
  calls.push(target);
  const bytes = Math.max(200, Math.round(target.width * target.height * target.quality * 0.1));
  return new Uint8Array(bytes).fill(7);
};

const noise = (length: number, seed = 1) => {
  const out = new Uint8Array(length);
  let x = seed;
  for (let i = 0; i < length; i++) { x = (Math.imul(x, 1103515245) + 12345) & 0x7fffffff; out[i] = (x >> 16) & 0xff; }
  return out;
};

/** One A4 page drawing a 2480×3508 "scan" stored as a JPEG-filtered stream. */
const scannedPdf = async (options: { gray?: boolean; smask?: boolean; indexed?: boolean } = {}) => {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  const dict = doc.context.obj({
    Type: 'XObject',
    Subtype: 'Image',
    Width: 2480,
    Height: 3508,
    BitsPerComponent: 8,
    ColorSpace: options.gray ? 'DeviceGray' : 'DeviceRGB',
    Filter: 'DCTDecode'
  });
  if (options.indexed) dict.set(PDFName.of('ColorSpace'), doc.context.obj(['Indexed', 'DeviceRGB', 1, '<000000FFFFFF>']));
  let smaskRef: PDFRef | undefined;
  if (options.smask) {
    const smask = PDFRawStream.of(doc.context.obj({
      Type: 'XObject', Subtype: 'Image', Width: 200, Height: 200, BitsPerComponent: 8, ColorSpace: 'DeviceGray', Filter: 'FlateDecode'
    }), new Uint8Array(deflateSync(noise(40000, 3))));
    smaskRef = doc.context.register(smask);
    dict.set(PDFName.of('SMask'), smaskRef);
  }
  const imageRef = doc.context.register(PDFRawStream.of(dict, noise(600_000)));
  page.node.setXObject(PDFName.of('Im1'), imageRef);
  const content = doc.context.register(doc.context.stream('q 595 0 0 842 0 0 cm /Im1 Do Q'));
  page.node.set(PDFName.of('Contents'), content);
  return { bytes: await doc.save(), imageRef, smaskRef };
};

test('targetSize caps the longest side at the chosen dpi across the page', () => {
  assert.deepEqual(targetSize(2480, 3508, 842, 150), { width: 1240, height: 1754 });
  assert.deepEqual(targetSize(800, 600, 842, 150), { width: 800, height: 600 });
});

test('a scanned page is downsampled to the page size at the chosen dpi and gets smaller', async () => {
  calls.length = 0;
  const { bytes } = await scannedPdf();
  const result = await compressPdf(bytes, { settings: { dpi: 150, quality: 0.72 }, reencode: fakeReencode, inflate, deflate });
  assert.equal(result.imagesFound, 1);
  assert.equal(result.imagesCompressed, 1);
  assert.deepEqual(calls[0], { width: 1240, height: 1754, quality: 0.72 });
  assert.ok(result.outputBytes < result.originalBytes / 2);
  assert.equal(compressionVerdict(result), 'smaller');

  const reloaded = await PDFDocument.load(result.output);
  const image = [...reloaded.context.enumerateIndirectObjects()]
    .map(([, object]) => object)
    .find((object) => object instanceof PDFRawStream && object.dict.get(PDFName.of('Subtype'))?.toString() === '/Image') as PDFRawStream;
  assert.equal((image.dict.get(PDFName.of('Width')) as PDFNumber).asNumber(), 1240);
  assert.equal((image.dict.get(PDFName.of('Length')) as PDFNumber).asNumber(), image.getContents().length);
});

test('grey JPEG sources are written back with an RGB colour space', async () => {
  const { bytes, imageRef } = await scannedPdf({ gray: true });
  const result = await compressPdf(bytes, { settings: { dpi: 150, quality: 0.72 }, reencode: fakeReencode, inflate });
  const doc = await PDFDocument.load(result.output);
  const image = doc.context.lookup(imageRef) as PDFRawStream;
  assert.equal(image.dict.get(PDFName.of('ColorSpace'))?.toString(), '/DeviceRGB');
});

test('soft masks are kept exactly and indexed images are skipped', async () => {
  const { bytes, smaskRef } = await scannedPdf({ smask: true });
  const before = (await PDFDocument.load(bytes)).context.lookup(smaskRef!) as PDFRawStream;
  const result = await compressPdf(bytes, { settings: { dpi: 150, quality: 0.72 }, reencode: fakeReencode, inflate });
  assert.equal(result.imagesFound, 1);
  const after = (await PDFDocument.load(result.output)).context.lookup(smaskRef!) as PDFRawStream;
  assert.deepEqual(after.getContents(), before.getContents());

  const indexed = await scannedPdf({ indexed: true });
  const skipped = await compressPdf(indexed.bytes, { settings: { dpi: 150, quality: 0.72 }, reencode: fakeReencode, inflate });
  assert.equal(skipped.imagesCompressed, 0);
  assert.equal(skipped.skipped['unsupported-color'], 1);
});

test('a text-only PDF is reported as not meaningfully smaller', async () => {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < 3; i++) doc.addPage().drawText('Quarterly report text only. '.repeat(3), { x: 40, y: 700, size: 10, font });
  const bytes = await doc.save();
  const result = await compressPdf(bytes, { settings: { dpi: 100, quality: 0.6 }, reencode: fakeReencode, inflate, deflate });
  assert.equal(result.imagesFound, 0);
  assert.notEqual(compressionVerdict(result), 'smaller');
});

test('flate images with PNG predictors are decoded before re-encoding', async () => {
  // Two rows of 2 RGB pixels, "Up" filter on the second row.
  const rows = new Uint8Array([0, 10, 20, 30, 40, 50, 60, 2, 1, 1, 1, 1, 1, 1]);
  assert.deepEqual([...unpredictPng(rows, 2, 3)], [10, 20, 30, 40, 50, 60, 11, 21, 31, 41, 51, 61]);

  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  const width = 1600, height = 1200;
  const raw = noise(width * height * 3, 9);
  const withFilterBytes = new Uint8Array(height * (width * 3 + 1));
  for (let r = 0; r < height; r++) withFilterBytes.set(raw.subarray(r * width * 3, (r + 1) * width * 3), r * (width * 3 + 1) + 1);
  const ref = doc.context.register(PDFRawStream.of(doc.context.obj({
    Type: 'XObject', Subtype: 'Image', Width: width, Height: height, BitsPerComponent: 8, ColorSpace: 'DeviceRGB',
    Filter: 'FlateDecode', DecodeParms: { Predictor: 15, Colors: 3, Columns: width, BitsPerComponent: 8 }
  }), new Uint8Array(deflateSync(withFilterBytes))));
  page.node.setXObject(PDFName.of('Im1'), ref);
  let seen: Uint8Array | undefined;
  const result = await compressPdf(await doc.save(), {
    settings: { dpi: 150, quality: 0.72 },
    inflate,
    reencode: async (image, target) => {
      if (image.kind === 'raw') seen = image.pixels;
      return fakeReencode(image, target);
    }
  });
  assert.deepEqual(result.skipped, {});
  assert.equal(result.imagesCompressed, 1);
  assert.deepEqual(seen?.subarray(0, 12), raw.subarray(0, 12));
  const out = (await PDFDocument.load(result.output)).context.lookup(ref) as PDFRawStream;
  assert.equal(out.dict.get(PDFName.of('Filter'))?.toString(), '/DCTDecode');
  assert.equal(out.dict.get(PDFName.of('DecodeParms')), undefined);
  assert.ok(!(out.dict.get(PDFName.of('Filter')) instanceof PDFArray));
});

test('target sizes pick the mildest setting that fits, or say the target was missed', async () => {
  const { bytes } = await scannedPdf();
  const roomy = await compressToTarget(bytes, 400 * 1024, { reencode: fakeReencode, inflate });
  assert.equal(roomy.reached, true);
  assert.equal(roomy.settings.dpi, 200);

  const tight = await compressToTarget(bytes, 60 * 1024, { reencode: fakeReencode, inflate });
  assert.equal(tight.reached, true);
  assert.ok(tight.outputBytes <= 60 * 1024);
  assert.ok(tight.settings.dpi < 150);

  const impossible = await compressToTarget(bytes, 2 * 1024, { reencode: fakeReencode, inflate });
  assert.equal(impossible.reached, false);
  assert.ok(impossible.outputBytes > 2 * 1024);
});

test('ASCII85 and ASCIIHex text layers decode to the original bytes', async () => {
  const { ascii85Decode, asciiHexDecode } = await import('../src/lib/compressPdf.ts');
  // "Man is" encoded by the reference ASCII85 alphabet, with the z shortcut for four zero bytes.
  assert.deepEqual(Array.from(ascii85Decode(new TextEncoder().encode('9jqo^BlbD-z~>'))), [77, 97, 110, 32, 105, 115, 32, 100, 0, 0, 0, 0]);
  assert.deepEqual(Array.from(asciiHexDecode(new TextEncoder().encode('4d61 6E7>'))), [0x4d, 0x61, 0x6e, 0x70]);
});

test('a JPEG wrapped in ASCII85 is recompressed like a plain JPEG', async () => {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  const jpegish = noise(60 * 1024, 9);
  // Encode jpegish as ASCII85 by hand.
  const chars: number[] = [];
  for (let i = 0; i < jpegish.length; i += 4) {
    const chunk = [jpegish[i], jpegish[i + 1] ?? 0, jpegish[i + 2] ?? 0, jpegish[i + 3] ?? 0];
    let value = ((chunk[0] << 24) >>> 0) + (chunk[1] << 16) + (chunk[2] << 8) + chunk[3];
    const digits: number[] = [];
    for (let d = 0; d < 5; d++) { digits.unshift((value % 85) + 33); value = Math.floor(value / 85); }
    chars.push(...digits.slice(0, Math.min(5, jpegish.length - i + 1)));
  }
  chars.push(0x7e, 0x3e);
  const dict = doc.context.obj({
    Type: 'XObject', Subtype: 'Image', Width: 2480, Height: 3508, BitsPerComponent: 8,
    ColorSpace: 'DeviceRGB', Filter: [PDFName.of('ASCII85Decode'), PDFName.of('DCTDecode')]
  });
  const ref = doc.context.register(PDFRawStream.of(dict, Uint8Array.from(chars)));
  page.node.setXObject(PDFName.of('Im0'), ref);
  const seen: Uint8Array[] = [];
  const result = await compressPdf(await doc.save(), {
    settings: { dpi: 100, quality: 0.6 },
    reencode: async (image, target) => { if (image.kind === 'jpeg') seen.push(image.bytes); return fakeReencode(image, target); },
    inflate
  });
  assert.equal(result.imagesCompressed, 1);
  assert.deepEqual(Array.from(seen[0]), Array.from(jpegish));
});
