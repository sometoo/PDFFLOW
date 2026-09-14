export type ImageQuality = 'small' | 'balanced' | 'high' | 'original';

export const IMAGE_LIMITS = { count: 50, totalBytes: 150 * 1024 * 1024, pixels: 40_000_000 };
const SETTINGS = { small: { edge: 1800, quality: 0.72 }, balanced: { edge: 2400, quality: 0.8 }, high: { edge: 3508, quality: 0.88 } };

export function fitImage(width: number, height: number, quality: ImageQuality) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0 || width * height > IMAGE_LIMITS.pixels) {
    throw new Error('IMAGE_DIMENSIONS');
  }
  const ratio = quality === 'original' ? 1 : Math.min(1, SETTINGS[quality].edge / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * ratio)), height: Math.max(1, Math.round(height * ratio)) };
}

/** Read dimensions before decoding to reject oversized canvases, plus JPEG EXIF orientation. */
export function inspectImage(bytes: Uint8Array): { kind: 'jpeg' | 'png'; width: number; height: number; orientation: number } {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length >= 24 && view.getUint32(0) === 0x89504e47 && view.getUint32(4) === 0x0d0a1a0a && view.getUint32(12) === 0x49484452) {
    return { kind: 'png', width: view.getUint32(16), height: view.getUint32(20), orientation: 1 };
  }
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error('IMAGE_FORMAT');
  let width = 0, height = 0, orientation = 1;
  for (let offset = 2; offset + 4 <= bytes.length;) {
    if (bytes[offset] !== 0xff) break;
    const marker = bytes[offset + 1];
    if (marker === 0xda || marker === 0xd9) break;
    if (marker === 0xff) { offset++; continue; }
    const length = view.getUint16(offset + 2);
    const end = offset + 2 + length;
    if (length < 2 || end > bytes.length) break;
    if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker) && length >= 8) {
      height = view.getUint16(offset + 5); width = view.getUint16(offset + 7);
    }
    if (marker === 0xe1 && length >= 16 && view.getUint32(offset + 4) === 0x45786966 && view.getUint16(offset + 8) === 0) {
      const base = offset + 10;
      const little = view.getUint16(base) === 0x4949;
      if ((little || view.getUint16(base) === 0x4d4d) && view.getUint16(base + 2, little) === 42) {
        const ifd = base + view.getUint32(base + 4, little);
        if (ifd >= base && ifd + 2 <= end) {
          const count = view.getUint16(ifd, little);
          for (let i = 0; i < count && ifd + 2 + (i + 1) * 12 <= end; i++) {
            const entry = ifd + 2 + i * 12;
            if (view.getUint16(entry, little) === 0x112 && view.getUint16(entry + 2, little) === 3 && view.getUint32(entry + 4, little) === 1) {
              const value = view.getUint16(entry + 8, little);
              if (value >= 1 && value <= 8) orientation = value;
            }
          }
        }
      }
    }
    offset = end;
  }
  if (!width || !height) throw new Error('IMAGE_FORMAT');
  return { kind: 'jpeg', width, height, orientation };
}

/** PDF coordinates are bottom-up; EXIF orientation is defined in top-down image coordinates. */
export function imageOrientationMatrix(orientation: number, width: number, height: number): [number, number, number, number, number, number] {
  switch (orientation) {
    case 2: return [-1, 0, 0, 1, width, 0];
    case 3: return [-1, 0, 0, -1, width, height];
    case 4: return [1, 0, 0, -1, 0, height];
    case 5: return [0, -1, -1, 0, height, width];
    case 6: return [0, -1, 1, 0, 0, width];
    case 7: return [0, 1, 1, 0, 0, 0];
    case 8: return [0, 1, -1, 0, height, 0];
    default: return [1, 0, 0, 1, 0, 0];
  }
}

export async function prepareImage(file: File, quality: ImageQuality) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const info = inspectImage(bytes);
  fitImage(info.width, info.height, quality);
  const pageWidth = info.orientation >= 5 ? info.height : info.width;
  const pageHeight = info.orientation >= 5 ? info.width : info.height;
  const original = { bytes, kind: info.kind, orientation: info.orientation, pageWidth, pageHeight };
  if (quality === 'original') return original;
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const canvas = document.createElement('canvas');
  try {
    const size = fitImage(bitmap.width, bitmap.height, quality);
    canvas.width = size.width; canvas.height = size.height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('IMAGE_CANVAS');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, size.width, size.height);
    context.drawImage(bitmap, 0, 0, size.width, size.height);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(result => result ? resolve(result) : reject(new Error('IMAGE_ENCODE')), 'image/jpeg', SETTINGS[quality].quality));
    // Reusing the JPEG also preserves quality if re-encoding offers no size saving.
    if (info.kind === 'jpeg' && blob.size >= bytes.byteLength) return original;
    return { bytes: new Uint8Array(await blob.arrayBuffer()), kind: 'jpeg' as const, orientation: 1, pageWidth, pageHeight };
  } finally {
    bitmap.close();
    canvas.width = 0; canvas.height = 0;
  }
}
