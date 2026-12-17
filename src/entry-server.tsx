import { renderToString } from 'react-dom/server';
import { HelmetProvider } from 'react-helmet-async';
import type { HelmetServerState } from 'react-helmet-async';
import { StaticRouter } from 'react-router-dom';
import { AppRoutes } from './App';
import { blogPosts } from './data/blogData';
import { blogPostsEn } from './data/blogDataEn';
import { pageLastModified } from './data/pageUpdates';
import { compressTargetRoutes } from './data/compressTargets';

const sharedRoutes = [
  '/',
  '/pdf-merge',
  '/pdf-split',
  '/pdf-extract-pages',
  '/pdf-delete-pages',
  '/pdf-rotate',
  '/jpg-to-pdf',
  '/pdf-to-jpg',
  '/pdf-metadata-viewer',
  '/pdf-remove-metadata',
  '/pdf-to-word',
  '/compress-pdf',
  '/about',
  '/privacy',
  '/terms',
  '/contact',
  '/editorial-policy',
  '/blog'
];

const englishRoutes = sharedRoutes.map((route) => route === '/' ? '/en' : `/en${route}`);

export const prerenderRoutes = [
  ...sharedRoutes,
  ...blogPosts.map((post) => `/blog/${post.slug}`),
  ...englishRoutes,
  ...compressTargetRoutes,
  ...blogPostsEn.map((post) => `/en/blog/${post.slug}`)
];

const latest = (...dates: (string | undefined)[]) => dates.filter(Boolean).sort().at(-1);

// Returns the YYYY-MM-DD date of the last reader-facing change for a route.
export const lastModifiedFor = (route: string): string | undefined => {
  const neutral = route.replace(/^\/en(?=\/|$)/, '') || '/';
  if (neutral.startsWith('/blog/')) {
    const slug = neutral.slice(6);
    const post = (route.startsWith('/en') ? blogPostsEn : blogPosts).find((item) => item.slug === slug);
    return post ? latest(post.date, post.updatedDate) : undefined;
  }
  if (neutral === '/blog') {
    const posts = route.startsWith('/en') ? blogPostsEn : blogPosts;
    return latest(pageLastModified['/blog'], ...posts.map((post) => latest(post.date, post.updatedDate)));
  }
  return pageLastModified[neutral];
};

interface HelmetContextValue {
  helmet?: HelmetServerState | null;
}

export const render = (url: string) => {
  const helmetContext: HelmetContextValue = {};
  const html = renderToString(
    <HelmetProvider context={helmetContext}>
      <StaticRouter location={url}>
        <AppRoutes />
      </StaticRouter>
    </HelmetProvider>
  );
  const helmet = helmetContext.helmet;

  return {
    html,
    head: helmet
      ? [helmet.title.toString(), helmet.meta.toString(), helmet.link.toString(), helmet.script.toString()].join('\n')
      : ''
  };
};
