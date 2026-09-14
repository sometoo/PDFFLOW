import test from 'node:test';
import assert from 'node:assert/strict';
import { needsPageOcr, ocrRenderScale, ocrParagraphs, MAX_OCR_PIXELS } from '../src/lib/ocrPolicy.ts';

test('OCR selection is page-local and force mode covers image/text mixed pages', () => {
  assert.equal(needsPageOcr(['A readable text page already present'], false), false);
  assert.equal(needsPageOcr(['  1  '], false), true);
  assert.equal(needsPageOcr(['A readable text page already present'], true), true);
});

test('OCR render aims for 300 dpi while bounding A4 and oversized pages', () => {
  assert.equal(ocrRenderScale(300, 400), 300 / 72);
  assert.ok(ocrRenderScale(595, 842) > 280 / 72);
  for (const [w, h] of [[10000, 10000], [50000, 10]]) {
    const scale = ocrRenderScale(w, h);
    assert.ok(Math.floor(w * scale) * Math.floor(h * scale) <= MAX_OCR_PIXELS);
    assert.ok(w * scale <= 8192 && h * scale <= 8192);
  }
  assert.throws(() => ocrRenderScale(0, 100));
});

test('OCR preserves paragraph boundaries and Korean while normalizing line breaks', () => {
  assert.deepEqual(ocrParagraphs('Hello\r\nworld\r\n\r\n한글 문서\n내용'), ['Hello world', '한글 문서 내용']);
  assert.deepEqual(ocrParagraphs(' \n'), []);
});
