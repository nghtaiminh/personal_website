/** Badge tones. Kept here so pages and cards cannot disagree about a status. */
export type Tone = 'ok' | 'active' | 'blocked' | 'idle';

/** Maps a project's status onto the badge palette. */
export const STATUS_TONE = {
  shipped: 'ok',
  maintained: 'ok',
  refactoring: 'active',
  wip: 'active',
  archived: 'idle',
} as const satisfies Record<string, Tone>;

export type ProjectStatus = keyof typeof STATUS_TONE;
