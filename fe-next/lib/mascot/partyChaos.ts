import type { MascotEvent } from '@/lib/blast/mascotState';

export type Chaos = 'hop' | 'launch' | 'splat';

const GAP_MS = 2500;

/** Which slapstick a word earns; each waits its turn after the last one. */
export function pickChaos(event: MascotEvent, lastAt: number, now: number): Chaos | null {
  if (now - lastAt < GAP_MS) return null;
  if (event.kind === 'word-rejected' || event.kind === 'duplicate-word') return 'splat';
  if (event.kind === 'word-submitted') return event.wordLength >= 6 ? 'launch' : event.wordLength >= 4 ? 'hop' : null;
  return null;
}
