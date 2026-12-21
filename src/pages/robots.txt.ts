import type { APIRoute } from 'astro';
import { site } from '@/config/site';

/**
 * robots.txt gerado no build. Aponta para o sitemap-index.xml produzido pela
 * integração oficial @astrojs/sitemap.
 */
export const GET: APIRoute = ({ site: astroSite }) => {
  const base = astroSite ?? new URL(site.url);
  const sitemapUrl = new URL('/sitemap-index.xml', base).href;

  const body = ['User-agent: *', 'Allow: /', '', `Sitemap: ${sitemapUrl}`, ''].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
