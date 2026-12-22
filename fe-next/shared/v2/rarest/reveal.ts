import { CROWD, rarityPoints, type Crowd } from './crowd';
import { spelled } from './words';
import type { Beat, ClueData, Reveal, RoundRow } from './types';

export const LAST_STANDING_BONUS = 25;
const OPENING_MS = 1500;
const CALLS = 3;

export interface Answered {
  seat: string;
  /** Normalised; empty when no answer came in. */
  word: string;
}

/**
 * Turn the answers into a show: the crowd leaves from the most common word to
 * the rarest, and everybody at the table drops when their word is called.
 */
export function buildReveal(clue: ClueData, crowd: Crowd, answers: Answered[], double: boolean): Reveal {
  const byWord = new Map<string, string[]>();
  for (const a of answers) if (a.word) byWord.set(a.word, [...(byWord.get(a.word) ?? []), a.seat]);

  const table = [...byWord.entries()]
    .map(([word, seats]) => ({ word, seats, n: crowd.count(word) }))
    .sort((a, b) => b.n - a.n || (a.word < b.word ? 1 : -1));
  const last = table[table.length - 1];

  // Longer tables get shorter beats, so the show never drags past ~20 seconds.
  const outMs = Math.max(1100, 2100 - table.length * 130);
  const beats: Beat[] = [];
  let left = CROWD;
  let at = OPENING_MS;
  let calls = 0;
  let pending = 0;
  const flush = () => {
    if (!pending) return;
    left = Math.max(0, left - pending);
    beats.push({ at, k: 'drain', n: pending, left });
    at += 750;
    pending = 0;
  };
  const others = crowd.ranked.filter((e) => !byWord.has(e.word));
  let i = 0;
  for (const row of table) {
    while (i < others.length && others[i].n >= row.n) {
      const o = others[i++];
      if (calls < CALLS && beats.every((b) => b.k !== 'drain')) {
        left = Math.max(0, left - o.n);
        beats.push({ at, k: 'call', word: spelled(o.word, clue), n: o.n, left });
        at += 900 - calls * 110;
        calls++;
      } else {
        pending += o.n;
      }
    }
    if (row === last) {
      // Everybody else is gone but the people who said this very word.
      pending = Math.max(0, left - row.n);
      flush();
      at += 900;
      beats.push({ at, k: 'last', word: spelled(row.word, clue), n: row.n, left: row.n, seats: row.seats });
      at += 2600;
    } else {
      flush();
      left = Math.max(0, left - row.n);
      beats.push({ at, k: 'out', word: spelled(row.word, clue), n: row.n, left, seats: row.seats });
      at += outMs;
    }
  }
  if (!last) {
    for (const o of others.slice(0, CALLS)) {
      left = Math.max(0, left - o.n);
      beats.push({ at, k: 'call', word: spelled(o.word, clue), n: o.n, left });
      at += 900;
    }
    at += 900;
  }

  const factor = double ? 2 : 1;
  const rows: RoundRow[] = answers.map((a) => {
    if (!a.word) return { seat: a.seat, word: '', n: 0, points: 0, snap: false, best: false };
    const n = crowd.count(a.word);
    const snap = (byWord.get(a.word)?.length ?? 0) > 1;
    const best = a.word === last.word && !snap && table.length > 1;
    const base = rarityPoints(n) * (snap ? 0.5 : 1) + (best ? LAST_STANDING_BONUS : 0);
    return { seat: a.seat, word: spelled(a.word, clue), n, points: Math.round(base) * factor, snap, best };
  });
  return { beats, length: at, rows, real: crowd.real };
}
