/**
 * A numbered list of classroom games a teacher can run today.
 *
 * Four rounds of critics said the same thing about `vocabulary-games-classroom` and
 * `esl-word-games`: the query ("vocabulary games for classroom", "ESL word games for
 * the classroom") is INFORMATIONAL. The reader wants a list of games with setup and
 * rules — what Sadlier and Teach-This give them — and we were answering with a
 * product pitch. Rewriting the pitch four times did not change the shape of the
 * answer, so this component is the shape change.
 *
 * The honesty rule that makes it safe to publish: `runsWith` is either a real id from
 * one of the three registries, or the literal `NO_DEVICE`. A game we cannot run is
 * allowed on the list — most of these are classic teacher games that need nothing but
 * the room — but it must say so rather than borrow the nearest product feature.
 * `__tests__/classGames.test.ts` pins that.
 */

/** A game that needs no screen at all. Not a registry id, and deliberately not one. */
export const NO_DEVICE = 'no-device' as const;

export type ClassGame = {
  /** Numbered in the rendered list; the number is positional, never written here. */
  name: string;
  /** One line: what the teacher does before the game starts. */
  setup: string;
  /** Two or three short lines: how it is played. */
  rules: string;
  /** e.g. "5-10 min" — a range a teacher can fit into a period. */
  time: string;
  /** e.g. "Whole class", "Pairs", "Groups of 4". */
  groupSize: string;
  /** The skill it drills, in the teacher's words. */
  drills: string;
  /**
   * A registry id — `CLASSROOM_GAME_MODES`, `BASE_PRACTICE_MODES` or `VOCAB_FOCUSES`
   * — or `NO_DEVICE`. Never a name invented for the copy.
   */
  runsWith: string;
  /** How LexiClash runs it, or why no device is needed. One line. */
  runsWithNote: string;
};

export type ClassGameSection = {
  heading: string;
  intro: string;
  /** Row labels, localized. */
  labels: { time: string; group: string; drills: string; setup: string; rules: string; onLexiClash: string };
  games: ClassGame[];
};
