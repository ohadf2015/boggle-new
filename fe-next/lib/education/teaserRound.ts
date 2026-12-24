import { landingDemoBoard } from '@/lib/education/landingDemoBoards';
import { isAdjacent, wordFromPath } from '@/lib/education/eslCefrDemo';

/** The sample round on the teacher teaser: one board, three pretend classmates, no network. */
export const TEASER_ROUND_SECONDS = 45;
export const TEASER_POINTS_PER_LETTER = 20;

export type TeaserPlayerId = 'a' | 'b' | 'c' | 'you';
export const TEASER_CLASSMATES = ['a', 'b', 'c'] as const;

/** When each classmate scores, in seconds from the start. A teacher who finds four words passes them all. */
const SCRIPT: ReadonlyArray<readonly [number, (typeof TEASER_CLASSMATES)[number], number]> = [
  [3, 'a', 60], [7, 'b', 60], [11, 'c', 60], [15, 'b', 40], [20, 'a', 60], [26, 'c', 40], [32, 'b', 60], [38, 'a', 40],
];

export function classmateScores(elapsedSeconds: number): Record<(typeof TEASER_CLASSMATES)[number], number> {
  const scores = { a: 0, b: 0, c: 0 };
  for (const [at, who, points] of SCRIPT) if (at <= elapsedSeconds) scores[who] += points;
  return scores;
}

export function wordPoints(word: string): number {
  return [...word].length * TEASER_POINTS_PER_LETTER;
}

export interface TeaserRow { id: TeaserPlayerId; score: number }

/** Highest first; the teacher wins a tie, so finding a word never looks like it did nothing. */
export function teaserRanking(elapsedSeconds: number, found: readonly string[]): TeaserRow[] {
  const mates = classmateScores(elapsedSeconds);
  const rows: TeaserRow[] = [
    { id: 'you', score: found.reduce((sum, word) => sum + wordPoints(word), 0) },
    ...TEASER_CLASSMATES.map((id) => ({ id, score: mates[id] })),
  ];
  return rows.sort((x, y) => y.score - x.score);
}

/** The path after touching tile `i`: extend, step back, or start again. */
export function nextTeaserPath(path: readonly number[], i: number): number[] {
  const last = path[path.length - 1];
  if (last === i) return path.slice(0, -1);
  if (path.length > 1 && path[path.length - 2] === i) return path.slice(0, -1);
  if (path.includes(i)) return [...path];
  if (last === undefined || isAdjacent(last, i)) return [...path, i];
  return [i];
}

/** The target word this path spells, if it is new. */
export function teaserWordAt(language: string, path: readonly number[], found: readonly string[]): string | null {
  const { letters, targets, minLength } = landingDemoBoard(language);
  if (path.length < minLength) return null;
  const word = wordFromPath(letters, [...path]);
  return targets.includes(word) && !found.includes(word) ? word : null;
}

/** Another target starts with these letters: a drag should not be cut at CAT on its way to CATS. */
export function teaserWordCanGrow(language: string, word: string, found: readonly string[]): boolean {
  return landingDemoBoard(language).targets.some((t) => t !== word && t.startsWith(word) && !found.includes(t));
}
