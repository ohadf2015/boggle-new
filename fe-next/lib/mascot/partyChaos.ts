import type { MascotEvent } from '@/lib/blast/mascotState';

export type Chaos = 'hop' | 'launch' | 'splat' | 'stampede';

const GAP_MS = 2500;

/** Which slapstick a game moment earns. Big moments interrupt; small ones wait their turn. */
export function pickChaos(event: MascotEvent, lastAt: number, now: number): Chaos | null {
  if (event.kind === 'combo-milestone' || event.kind === 'wave-clear' || event.kind === 'personal-best') return 'stampede';
  if (now - lastAt < GAP_MS) return null;
  if (event.kind === 'word-rejected' || event.kind === 'duplicate-word') return 'splat';
  if (event.kind === 'word-submitted') return event.wordLength >= 6 ? 'launch' : event.wordLength >= 4 ? 'hop' : null;
  return null;
}
