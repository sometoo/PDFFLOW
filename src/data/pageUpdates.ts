// Last date each page's visible content changed, used for <lastmod> in the
// sitemap. Update a page's date only when its reader-facing text changes, not
// for link, styling or build-only edits, so search engines can trust lastmod.
// Blog posts use their own date / updatedDate fields instead.
export const pageLastModified: Record<string, string> = {
  '/': '2026-12-17',
  '/pdf-merge': '2026-12-17',
  '/pdf-split': '2026-12-17',
  '/pdf-extract-pages': '2026-12-17',
  '/pdf-delete-pages': '2026-12-17',
  '/pdf-rotate': '2026-12-17',
  '/jpg-to-pdf': '2026-12-17',
  '/pdf-to-jpg': '2026-12-17',
  '/pdf-metadata-viewer': '2026-12-17',
  '/pdf-remove-metadata': '2026-12-17',
  '/pdf-to-word': '2026-12-17',
  '/compress-pdf': '2026-12-17',
  '/compress-pdf-to-100kb': '2026-12-17',
  '/compress-pdf-to-200kb': '2026-12-17',
  '/compress-pdf-to-500kb': '2026-12-17',
  '/compress-pdf-to-1mb': '2026-12-17',
  '/about': '2026-09-15',
  '/privacy': '2026-09-15',
  '/terms': '2026-09-15',
  '/contact': '2026-12-17',
  '/editorial-policy': '2026-09-15',
  '/blog': '2026-09-15'
};
