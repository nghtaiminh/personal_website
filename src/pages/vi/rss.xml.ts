// Vietnamese feed. See src/lib/feed.ts.
import type { APIContext } from 'astro';
import { feedFor } from '../../lib/feed';

export const GET = (context: APIContext) => feedFor('vi', context);
