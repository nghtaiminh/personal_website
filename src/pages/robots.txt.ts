/*
  robots.txt, generated rather than kept in public/ so the sitemap URL is built
  from `site` in astro.config.mjs. A hand-written copy is how the file ends up
  pointing at the old domain after a move.

  Everything is crawlable. Nothing here is private, and /cv in particular is
  meant to be found.
*/
import type { APIContext } from 'astro';

export function GET({ site }: APIContext) {
  const body = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${new URL('sitemap-index.xml', site)}`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
