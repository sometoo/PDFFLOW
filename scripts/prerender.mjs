import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

// Cloudflare's Email Address Obfuscation rewrites mailto links into
// /cdn-cgi/l/email-protection, which crawlers report as a 404 and which hides
// the contact address from reviewers. These markers tell Cloudflare to leave
// the prerendered page alone. They sit outside #root, so hydration is unaffected.
const EMAIL_OFF = '<!--email_off-->';
const EMAIL_ON = '<!--/email_off-->';

export const buildDocument = (cleanTemplate, route, rendered) => {
  const metadataPattern = /<title>[\s\S]*?<\/title>|<meta\s+[^>]*\/>|<link\s+[^>]*\/>/gi;
  const renderedMetadata = [...rendered.html.matchAll(metadataPattern)].map((match) => match[0]).join('\n');
  const headHtml = rendered.head.trim() || renderedMetadata;
  const bodyHtml = rendered.html.replace(metadataPattern, '');

  return cleanTemplate
    .replace('<html lang="ko">', `<html lang="${route.startsWith('/en') ? 'en' : 'ko'}">`)
    .replace('</head>', `${EMAIL_OFF}${headHtml}${EMAIL_ON}\n  </head>`)
    .replace('<div id="root"></div>', `${EMAIL_OFF}<div id="root">${bodyHtml}</div>${EMAIL_ON}`);
};

// Sitemap URLs use the trailing-slash form that Cloudflare Pages serves with
// a 200 (the slashless form answers 308), matching canonical and hreflang.
export const sitemapLoc = (siteOrigin, route) => `${siteOrigin}${route === '/' ? '/' : `${route.replace(/\/+$/, '')}/`}`;

const decodeEntities = (text) => text
  .replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** Reads the <title> and meta description that a rendered route put in its head. */
export const pageSummary = (head) => ({
  title: decodeEntities((head.match(/<title[^>]*>([\s\S]*?)<\/title>/i) ?? [])[1] ?? '').trim(),
  description: decodeEntities((head.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/i) ?? [])[1] ?? '').trim()
});

/** Lists routes that share a title or a description with another route. */
export const findDuplicateSummaries = (pages) => {
  const problems = [];
  for (const field of ['title', 'description']) {
    const seen = new Map();
    for (const page of pages) {
      const value = page[field];
      if (!value) { problems.push(`${page.route} has no ${field}`); continue; }
      if (seen.has(value)) problems.push(`${page.route} repeats the ${field} of ${seen.get(value)}`);
      else seen.set(value, page.route);
    }
  }
  return problems;
};

const sectionOf = (route) => {
  const neutral = route.replace(/^\/en(?=\/|$)/, '') || '/';
  if (neutral.startsWith('/blog/')) return 'guides';
  if (/^\/(about|privacy|terms|contact|editorial-policy|blog)$/.test(neutral) || neutral === '/') return 'site';
  return 'tools';
};

/** A plain-text map of the site for language-model crawlers (llmstxt.org format). */
export const buildLlmsTxt = (siteOrigin, pages) => {
  const english = pages.filter((page) => page.route === '/en' || page.route.startsWith('/en/'));
  const korean = pages.filter((page) => !(page.route === '/en' || page.route.startsWith('/en/')));
  const list = (items) => items.map((page) => `- [${page.title.replace(/\s*[|-]\s*PDFFlow$/, '')}](${sitemapLoc(siteOrigin, page.route)}): ${page.description}`).join('\n');
  const pick = (items, section) => items.filter((page) => sectionOf(page.route) === section);
  return [
    '# PDFFlow',
    '',
    '> Free PDF tools that run in the browser: compress, merge, split, extract, delete and rotate pages, convert JPG and PDF, PDF to Word with OCR, and view or remove metadata. Files are processed on the user\'s device and are not uploaded to a PDFFlow server. Each tool page lists measured results and known limits.',
    '',
    'Pages exist in English (under /en/) and Korean. Size-limit pages such as "Compress PDF to 100 KB" are English only.',
    '',
    '## Tools',
    list(pick(english, 'tools')),
    '',
    '## Guides',
    list(pick(english, 'guides')),
    '',
    '## About this site',
    list(pick(english, 'site')),
    '',
    '## Optional',
    '',
    'Korean pages (한국어):',
    list(korean),
    ''
  ].join('\n');
};

export const buildSitemap = (siteOrigin, routes, lastModifiedFor = () => undefined) => [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...routes.map((route) => {
    const isToolOrHome = route === '/' || route === '/en' || /pdf|jpg/.test(route) && !route.includes('/blog/');
    const isBlog = route === '/blog' || route === '/en/blog' || route.includes('/blog/');
    const lastmod = lastModifiedFor(route);
    return [
      '  <url>',
      `    <loc>${sitemapLoc(siteOrigin, route)}</loc>`,
      ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
      `    <changefreq>${isBlog ? 'monthly' : isToolOrHome ? 'weekly' : 'yearly'}</changefreq>`,
      `    <priority>${route === '/' || route === '/en' ? '1.0' : isToolOrHome ? '0.9' : isBlog ? '0.7' : '0.4'}</priority>`,
      '  </url>'
    ].join('\n');
  }),
  '</urlset>',
  ''
].join('\n');

const prerender = async () => {
  const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
  const distDir = join(projectRoot, 'dist');
  const siteOrigin = process.env.VITE_SITE_URL || 'https://www.pdfflow.xyz';
  const vite = await createServer({
    root: projectRoot,
    appType: 'custom',
    server: { middlewareMode: true }
  });

  try {
    const { prerenderRoutes, render, lastModifiedFor } = await vite.ssrLoadModule('/src/entry-server.tsx');
    const template = await readFile(join(distDir, 'index.html'), 'utf8');
    const cleanTemplate = template
      .replace(/<title>[\s\S]*?<\/title>/i, '')
      .replace(/\s*<meta\s+(?:name|property)="(?:description|robots|og:[^"]+|twitter:[^"]+)"[^>]*>/gi, '');

    const pages = [];
    for (const route of prerenderRoutes) {
      const rendered = render(route);
      pages.push({ route, ...pageSummary(rendered.head.trim() || rendered.html) });
      const outputPath = route === '/'
        ? join(distDir, 'index.html')
        : join(distDir, route.slice(1), 'index.html');
      await mkdir(dirname(outputPath), { recursive: true });
      await writeFile(outputPath, buildDocument(cleanTemplate, route, rendered), 'utf8');
    }

    await writeFile(join(distDir, '404.html'), buildDocument(cleanTemplate, '/404', render('/404')), 'utf8');

    const sitemap = buildSitemap(siteOrigin, prerenderRoutes, lastModifiedFor);
    await writeFile(join(distDir, 'sitemap.xml'), sitemap, 'utf8');

    const duplicates = findDuplicateSummaries(pages);
    if (duplicates.length > 0) throw new Error(`Every page needs its own title and description:\n${duplicates.join('\n')}`);
    await writeFile(join(distDir, 'llms.txt'), buildLlmsTxt(siteOrigin, pages), 'utf8');

    console.log(`Prerendered ${prerenderRoutes.length} indexable routes plus 404.html.`);
  } finally {
    await vite.close();
  }
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await prerender();
}
