import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

// Checks observable navigation and metadata contracts, not an AdSense score.
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.SMOKE_ORIGIN || 'http://127.0.0.1:4173';
const clean = path => path.replace(/\/+$/, '') || '/';
const response = await fetch(`${origin}/sitemap.xml`);
assert.equal(response.status, 200);
const routes = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => clean(new URL(match[1]).pathname));
assert.equal(new Set(routes).size, routes.length, 'No duplicate sitemap routes');
const known = new Set(routes);
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext();
await context.route(/googlesyndication|doubleclick|google-analytics/, route => route.abort());
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push({ url: page.url(), error: error.message }));
const titles = new Set();
const summaries = [];
try {
  for (const route of routes) {
    const response = await page.goto(origin + (route === '/' ? '/' : route + '/'));
    assert.equal(response.status(), 200, route);
    const state = await page.evaluate(() => ({
      title: document.title,
      h1: [...document.querySelectorAll('h1')].map(node => node.textContent.trim()),
      lang: document.documentElement.lang,
      description: document.querySelector('meta[name="description"]')?.content,
      canonical: [...document.querySelectorAll('link[rel="canonical"]')].map(node => node.href),
      alternates: [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map(node => ({ lang: node.hreflang, url: node.href })),
      links: [...document.querySelectorAll('a[href]')].map(node => node.getAttribute('href')),
      robots: document.querySelector('meta[name="robots"]')?.content,
      schema: [...document.querySelectorAll('script[type="application/ld+json"]')].map(node => JSON.parse(node.textContent)),
    }));
    assert.equal(state.h1.length, 1, route + ': one H1');
    assert.ok(state.h1[0] && state.title && state.description, route + ': useful page labels');
    assert.ok(!titles.has(state.title), route + ': distinct title'); titles.add(state.title);
    assert.equal(state.lang, route === '/en' || route.startsWith('/en/') ? 'en' : 'ko');
    assert.equal(state.canonical.length, 1);
    assert.equal(clean(new URL(state.canonical[0]).pathname), route);
    assert.ok(!state.robots?.includes('noindex'), route + ': not hidden from review');
    assert.deepEqual(state.alternates.map(link => link.lang).sort(), ['en', 'ko', 'x-default']);
    for (const link of state.alternates) assert.ok(known.has(clean(new URL(link.url).pathname)), 'Unknown language route: ' + link.url);
    for (const href of state.links) {
      if (!href.startsWith('/') || href.startsWith('//')) continue;
      const path = clean(new URL(href, origin).pathname);
      if (/\.[a-z0-9]+$/i.test(path)) continue;
      assert.ok(known.has(path), route + ': broken internal route ' + path);
    }
    // Ratings/reviews must not be manufactured for rich results.
    assert.ok(!JSON.stringify(state.schema).includes('aggregateRating'));
    summaries.push({ route, title: state.title, internalLinksChecked: state.links.length });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['/en/', '/', '/en/blog/', '/en/about/', '/en/privacy/']) {
    await page.goto(origin + route);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), route + ': mobile overflow');
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(origin + '/en/');
  for (const [name, id] of [['Tools','desktop-tools'],['Convert','desktop-convert'],['Privacy','desktop-privacy']]) {
    const button = page.getByRole('button', { name, exact: true });
    await button.focus(); await page.keyboard.press('Enter');
    assert.equal(await button.getAttribute('aria-expanded'), 'true');
    await page.keyboard.press('Tab');
    assert.ok(await page.evaluate(id => document.getElementById(id)?.contains(document.activeElement), id));
    await page.keyboard.press('Escape');
    assert.equal(await button.getAttribute('aria-expanded'), 'false');
  }
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ routesChecked: summaries.length, errors, summaries }));
} finally { await browser.close(); }
