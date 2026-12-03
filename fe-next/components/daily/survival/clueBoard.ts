import type { Language } from '@/types';
import type { LetterFeedback } from '@/utils/wordHuntFeedback';
import { normalizeLetter } from '@/shared/utils/wordNormalization';

export interface ClueAttempt {
  word?: string;
  feedback: readonly LetterFeedback[];
  isDiscovery?: boolean;
}

export interface ClueBoardInput {
  /** All `?` when the target is hidden (multiplayer): counts are then inferred from feedback. */
  target: string;
  language?: Language;
  attempts: readonly ClueAttempt[];
  /** Positions opened by a hint, the shop or an extra life. */
  revealed?: Iterable<number>;
  /** Free starter letters, `_` where unknown. */
  starter?: readonly string[];
}

export interface ClueSlot {
  letter: string;
  kind: 'green' | 'yellow';
}

export interface ClueBoard {
  slots: (ClueSlot | null)[];
  /** Letters known to be in the word but not yet placed, with how many are still unplaced. */
  wrongSpot: { letter: string; count: number }[];
  /** Letters known not to be in the word at all. */
  absent: string[];
}

export const clueKey = (ch: string, language: Language = 'en') => normalizeLetter(ch, language).toUpperCase();
const keyOf = clueKey;

/** The one source of truth for what the player knows about the hidden word. */
export function deriveClueBoard({ target, language = 'en', attempts, revealed = [], starter = [] }: ClueBoardInput): ClueBoard {
  const length = [...target].length;
  const targetChars = [...target.toUpperCase()];
  const hidden = targetChars.every((c) => c === '?');
  const slots: (ClueSlot | null)[] = Array.from({ length }, () => null);
  const green = (pos: number, letter: string) => {
    if (pos >= 0 && pos < length) slots[pos] = { letter: hidden ? letter.toUpperCase() : targetChars[pos], kind: 'green' };
  };

  starter.forEach((ch, i) => { if (ch && ch !== '_' && ch !== '?') green(i, ch); });
  if (!hidden) for (const i of revealed) green(i, targetChars[i]);
  for (const a of attempts) {
    // A word longer than the target would line up with it and give away whole runs of positions.
    if (a.isDiscovery && [...(a.word ?? '')].length > length) continue;
    for (const fb of a.feedback) if (fb.feedback === 'green') green(fb.position, fb.letter);
  }

  const greenCount = new Map<string, number>();
  for (const s of slots) if (s) greenCount.set(keyOf(s.letter, language), (greenCount.get(keyOf(s.letter, language)) ?? 0) + 1);

  const seen = new Map<string, number>();
  const grayed = new Set<string>();
  const order: string[] = [];
  for (const a of attempts) {
    const inWord = new Map<string, number>();
    for (const fb of a.feedback) {
      const k = keyOf(fb.letter, language);
      if (!order.includes(k)) order.push(k);
      if (fb.feedback === 'gray') grayed.add(k);
      else inWord.set(k, (inWord.get(k) ?? 0) + 1);
    }
    inWord.forEach((n, k) => seen.set(k, Math.max(seen.get(k) ?? 0, n)));
  }

  const total = new Map<string, number>();
  if (!hidden) for (const c of targetChars) total.set(keyOf(c, language), (total.get(keyOf(c, language)) ?? 0) + 1);
  const totalOf = (k: string) => (hidden ? Math.max(seen.get(k) ?? 0, greenCount.get(k) ?? 0) : total.get(k) ?? 0);

  const unplaced = new Map<string, number>();
  for (const k of new Set([...seen.keys(), ...greenCount.keys()])) {
    const known = Math.min(totalOf(k), Math.max(seen.get(k) ?? 0, greenCount.get(k) ?? 0));
    const left = known - (greenCount.get(k) ?? 0);
    if (left > 0) unplaced.set(k, left);
  }

  // Newest sighting wins a slot; a letter marks no more slots than it has unplaced copies.
  const marked = new Map<string, number>();
  for (const a of [...attempts].reverse()) {
    for (const fb of a.feedback) {
      if (fb.feedback !== 'yellow' || fb.position >= length || slots[fb.position]) continue;
      const k = keyOf(fb.letter, language);
      if ((marked.get(k) ?? 0) >= (unplaced.get(k) ?? 0)) continue;
      slots[fb.position] = { letter: k, kind: 'yellow' };
      marked.set(k, (marked.get(k) ?? 0) + 1);
    }
  }

  return {
    slots,
    wrongSpot: [...unplaced.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([letter, count]) => ({ letter, count })),
    absent: order.filter((k) => grayed.has(k) && totalOf(k) === 0),
  };
}

/** What `after` knows that `before` did not: newly placed slots and newly seen letters. */
export function newClueInfo(before: ClueBoard, after: ClueBoard): { greens: number[]; letters: string[] } {
  const greens = after.slots.flatMap((s, i) => (s?.kind === 'green' && before.slots[i]?.kind !== 'green' ? [i] : []));
  const had = new Map(before.wrongSpot.map((w) => [w.letter, w.count]));
  const letters = after.wrongSpot.filter((w) => w.count > (had.get(w.letter) ?? 0)).map((w) => w.letter);
  return { greens, letters };
}

export type OverlayTone = 'green' | 'yellow' | 'placed' | 'present' | 'gray';

/**
 * How a just-submitted word's letters flash. A letter whose every copy is already placed flashes as
 * placed, never as wrong-spot; a word longer than the hidden one shows presence only, no positions.
 */
export function overlayTones(feedback: readonly LetterFeedback[], board: ClueBoard, targetLength: number, language: Language = 'en'): OverlayTone[] {
  const longer = feedback.length > targetLength;
  const unplaced = new Set(board.wrongSpot.map((w) => w.letter));
  return feedback.map((fb) => {
    if (fb.feedback === 'gray') return 'gray';
    if (fb.feedback === 'green') return longer ? (unplaced.has(clueKey(fb.letter, language)) ? 'present' : 'placed') : 'green';
    if (!unplaced.has(clueKey(fb.letter, language))) return 'placed';
    return longer ? 'present' : 'yellow';
  });
}
