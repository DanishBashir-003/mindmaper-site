import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { INDEXABLE_STATIC_PATHS, SITE_URL } from '../config';

export const GET: APIRoute = async () => {
  const guides = (await getCollection('guides')).filter((g) => !g.data.draft && !g.data.noindex);
  const paths = [...INDEXABLE_STATIC_PATHS, ...guides.map((g) => `/guides/${g.id}/`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
    .map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`)
    .join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
