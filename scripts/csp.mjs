import { createHash } from 'node:crypto';
import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const INLINE = /<script(?![^>]*\b(?:src=|application\/))[^>]*>([\s\S]+?)<\/script>/g;
/** Cloudflare ignores a longer line in _headers. */
const LONGEST_LINE = 2000;

/**
 * Lists the hash of every inline script in the Content-Security-Policy, so the browser
 * runs those and no others. All pages share one list, because moving between pages
 * keeps the policy of the first.
 *
 * @returns {import('astro').AstroIntegration}
 */
export default function csp() {
  return {
    name: 'csp',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const hashes = new Set();
        for (const page of globSync('**/*.html', { cwd: dist })) {
          for (const [, script] of readFileSync(join(dist, page), 'utf8').matchAll(INLINE)) {
            hashes.add(`'sha256-${createHash('sha256').update(script).digest('base64')}'`);
          }
        }
        const file = join(dist, '_headers');
        const headers = readFileSync(file, 'utf8').replace('INLINE_SCRIPTS', [...hashes].join(' '));
        if (headers.split('\n').some((line) => line.length > LONGEST_LINE)) {
          throw new Error('A line in _headers is too long for Cloudflare, which would ignore it.');
        }
        writeFileSync(file, headers);
        logger.info(`${hashes.size} inline scripts allowed`);
      },
    },
  };
}
