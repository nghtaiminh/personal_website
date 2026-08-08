// English feed. The shape lives in src/lib/feed.ts so both languages agree.
import type { APIContext } from 'astro';
import { feedFor } from '../lib/feed';

export const GET = (context: APIContext) => feedFor('en', context);
