import assert from 'node:assert/strict';
import test from 'node:test';
import { withTrailingSlash } from '../src/lib/pathname.ts';
import { toolNotes, getToolNotes } from '../src/data/toolNotes.ts';
import { toolGuides } from '../src/data/toolGuides.ts';
import { readingMinutes } from '../src/lib/readingTime.ts';
import { blogPosts } from '../src/data/blogData.ts';
import { operatorDetails } from '../src/data/siteOperator.ts';

test('withTrailingSlash matches the URLs Cloudflare Pages serves with 200', () => {
  assert.equal(withTrailingSlash('/'), '/');
  assert.equal(withTrailingSlash('/en'), '/en/');
  assert.equal(withTrailingSlash('/pdf-split'), '/pdf-split/');
  assert.equal(withTrailingSlash('/en/blog/some-post/'), '/en/blog/some-post/');
});

test('sitemap uses trailing-slash locations and lastmod dates', async () => {
  const { buildSitemap, sitemapLoc } = await import('../scripts/prerender.mjs');
  assert.equal(sitemapLoc('https://www.pdfflow.xyz', '/'), 'https://www.pdfflow.xyz/');
  assert.equal(sitemapLoc('https://www.pdfflow.xyz', '/en/pdf-merge'), 'https://www.pdfflow.xyz/en/pdf-merge/');
  const xml = buildSitemap('https://www.pdfflow.xyz', ['/pdf-merge', '/unknown'], (route: string) => (route === '/pdf-merge' ? '2026-12-17' : undefined));
  assert.match(xml, /<loc>https:\/\/www\.pdfflow\.xyz\/pdf-merge\/<\/loc>\s*<lastmod>2026-12-17<\/lastmod>/);
  assert.match(xml, /<loc>https:\/\/www\.pdfflow\.xyz\/unknown\/<\/loc>/);
  assert.doesNotMatch(xml, /\/unknown\/<\/loc>\s*<lastmod>/);
});

test('every tool has its own privacy and work notes in both languages', () => {
  assert.deepEqual(Object.keys(toolNotes).sort(), Object.keys(toolGuides).sort());
  for (const lang of ['en', 'ko'] as const) {
    const privacy = Object.values(toolNotes).map((notes) => notes[lang].privacy);
    const work = Object.values(toolNotes).map((notes) => notes[lang].work);
    assert.equal(new Set(privacy).size, privacy.length);
    assert.equal(new Set(work).size, work.length);
  }
  assert.ok(getToolNotes('/en/pdf-merge/', true)?.privacy.startsWith('The PDFs'));
});

test('reading time is computed from the article text', () => {
  for (const post of blogPosts) {
    const minutes = readingMinutes(post, false);
    assert.ok(minutes >= 1 && minutes <= 15);
  }
});

test('empty operator fields are not shown', () => {
  assert.deepEqual(operatorDetails(true), []);
});
