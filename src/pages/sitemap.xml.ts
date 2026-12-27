/**
 * Sitemap for search engines: every page in both languages, each pointing to its translation.
 * New projects are picked up automatically. A new standalone page needs adding to `paths`.
 */
import type { APIRoute } from 'astro';
import { categories, href, languages } from '../i18n/ui';
import { picks } from '../lib/picks';
import { projects } from '../lib/projects';

const paths = [
  '/',
  '/about/',
  ...categories.map((c) => `/${c}/`),
  ...(picks.length ? ['/worth-stealing/'] : []),
  ...projects.map((p) => `/work/${p.slug}/`),
];

export const GET: APIRoute = ({ site }) => {
  const url = (lang: string, path: string) => new URL(href(`/${lang}${path}`), site).href;
  const entries = paths.flatMap((path) => {
    const alternates = [...languages.map((l) => [l, url(l, path)]), ['x-default', url('en', path)]]
      .map(([l, u]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${u}"/>`)
      .join('');
    return languages.map((l) => `<url><loc>${url(l, path)}</loc>${alternates}</url>`);
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
