// robots.txt: permite todo e indica el sitemap. La URL sale de SITE_URL (src/consts.ts).
import type { APIRoute } from 'astro';
import { SITE_URL } from '../consts';

export const GET: APIRoute = () =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap-index.xml', SITE_URL).href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
