import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { withBase } from '../lib/paths';

export const GET: APIRoute = async ({ site }) => {
  const origin = (site?.toString() ?? 'https://pengfei-felix.github.io').replace(/\/$/, '');
  const entries = await getCollection('docs');

  const urls = [
    `${origin}${withBase('')}`,
    ...entries
      .filter((e) => e.id !== 'index')
      .map((e) => `${origin}${withBase(e.id)}`),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${encodeURI(u)}</loc></url>`).join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
