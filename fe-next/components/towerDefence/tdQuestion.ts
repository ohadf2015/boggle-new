import { forked, shuffle } from '@/shared/td/rng';
import { currentWard, strikeTarget } from '@/shared/td/runes';
import type { TdState } from '@/shared/td/types';

export interface LessonWord {
  word: string;
  meaning: string;
}

/**
 * The rune strike asks about the ward the toughest warded enemy carries (or the wave's ward): its
 * meaning, and that word among two others in a seeded order, so the answer has no fixed slot.
 */
export function strikeQuestion(words: readonly LessonWord[], s: TdState, turn: number) {
  const index = strikeTarget(s)?.ward ?? currentWard(s) ?? (turn * 7) % words.length;
  const rng = forked(s, turn + 1, Math.round(s.time * 60));
  const others = shuffle(rng, words.map((_, i) => i).filter((i) => i !== index)).slice(0, 2);
  const choices = shuffle(rng, [index, ...others]).map((i) => words[i]!.word);
  return { index, answer: words[index]!, choices };
}
