import test from 'node:test';
import assert from 'node:assert/strict';
import { fitImage, inspectImage, imageOrientationMatrix, prepareImage } from '../src/lib/imageCompression.ts';

test('compression caps long edge without upscaling and preserves proportions', () => {
  assert.deepEqual(fitImage(6000, 4000, 'balanced'), { width: 2400, height: 1600 });
  assert.deepEqual(fitImage(4000, 6000, 'small'), { width: 1200, height: 1800 });
  assert.deepEqual(fitImage(600, 400, 'high'), { width: 600, height: 400 });
  assert.deepEqual(fitImage(6000, 4000, 'original'), { width: 6000, height: 4000 });
  for (const dimensions of [[0, 20], [Infinity, 20], [10000, 10000], [NaN, 20]]) {
    assert.throws(() => fitImage(dimensions[0], dimensions[1], 'balanced'), /IMAGE_DIMENSIONS/);
  }
});

test('image signature validation rejects mislabeled files and reads PNG dimensions', () => {
  assert.throws(() => inspectImage(new Uint8Array([1, 2, 3])), /IMAGE_FORMAT/);
  const png = new Uint8Array(24);
  png.set([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]);
  const view = new DataView(png.buffer);
  view.setUint32(16, 1920); view.setUint32(20, 1080);
  assert.deepEqual(inspectImage(png), { kind: 'png', width: 1920, height: 1080, orientation: 1 });
});

function jpegWithOrientation(orientation: number) {
  const bytes = new Uint8Array(51);
  bytes.set([255, 216, 255, 225, 0, 34, 69, 120, 105, 102, 0, 0, 73, 73, 42, 0, 8, 0, 0, 0, 1, 0, 18, 1, 3, 0, 1, 0, 0, 0, orientation, 0, 0, 0, 0, 0, 0, 0]);
  bytes.set([255, 192, 0, 11, 8, 0, 100, 0, 200, 1, 1, 17, 0], 38);
  return bytes;
}

test('JPEG EXIF is inspected and original mode retains bytes without browser decode', async () => {
  const bytes = jpegWithOrientation(6);
  assert.deepEqual(inspectImage(bytes), { kind: 'jpeg', width: 200, height: 100, orientation: 6 });
  const result = await prepareImage(new File([bytes], 'photo.jpg', { type: 'image/jpeg' }), 'original');
  assert.deepEqual(result.bytes, bytes);
  assert.equal(result.pageWidth, 100);
  assert.equal(result.pageHeight, 200);
  assert.equal(result.orientation, 6);
});

test('all EXIF transforms keep corners within the correctly oriented page', () => {
  for (let orientation = 1; orientation <= 8; orientation++) {
    const [a, b, c, d, e, f] = imageOrientationMatrix(orientation, 200, 100);
    const points = [[0, 0], [200, 0], [0, 100], [200, 100]].map(([x, y]) => [a*x + c*y + e, b*x + d*y + f]);
    assert.equal(Math.min(...points.map(p => p[0])), 0);
    assert.equal(Math.min(...points.map(p => p[1])), 0);
    assert.equal(Math.max(...points.map(p => p[0])), orientation >= 5 ? 100 : 200);
    assert.equal(Math.max(...points.map(p => p[1])), orientation >= 5 ? 200 : 100);
  }
  // EXIF 6 maps the raw top-left corner to the displayed top-right (90° clockwise).
  const [a, b, c, d, e, f] = imageOrientationMatrix(6, 200, 100);
  assert.deepEqual([a*0 + c*100 + e, b*0 + d*100 + f], [100, 200]);
});
