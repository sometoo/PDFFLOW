import test from 'node:test';
import assert from 'node:assert/strict';
import { describeDone } from '../src/lib/doneInfo.ts';

test('describeDone names the file, size and page count', () => {
  assert.equal(describeDone({ fileName: 'merged.pdf', bytes: 2048, pages: 3 }, true), 'merged.pdf (2.0 KB, 3 pages)');
  assert.equal(describeDone({ fileName: 'merged.pdf', bytes: 2048, pages: 1 }, false), 'merged.pdf (2.0 KB, 1쪽)');
  assert.equal(describeDone({ fileName: 'pages.zip', bytes: 3 * 1024 * 1024, files: 4 }, true), 'pages.zip (3.00 MB, 4 files inside)');
});
