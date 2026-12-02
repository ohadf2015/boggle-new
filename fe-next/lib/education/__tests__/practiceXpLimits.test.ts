import { describe, it, expect, vi, afterEach } from "vitest";

vi.mock("@/utils/logger", () => ({ default: { error: vi.fn(), warn: vi.fn(), info: vi.fn() } }));

import logger from "@/utils/logger";
import { EDUCATION_XP_CONFIG } from "@/backend/modules/educationXpManager";
import {
  PRACTICE_DAILY_XP_CAP,
  PRACTICE_FIXED_COUNT_CEILING,
  PRACTICE_XP_LIMIT_TIMEOUT_MS,
  allowedPracticeXp,
  capPracticeXpInput,
  readPracticeXpLimits,
} from "../practiceXpLimits";

type Answer = { data: unknown; error: unknown } | "hang";

function adminWith(lesson: Answer, sessions: Answer) {
  const calls: Array<[string, unknown[]]> = [];
  const client = {
    from(table: string) {
      const answer = table === "vocabulary_lessons" ? lesson : sessions;
      const settle = () => (answer === "hang" ? new Promise(() => undefined) : Promise.resolve(answer));
      const builder: Record<string, unknown> = {};
      for (const method of ["select", "eq", "gte", "gt", "limit", "abortSignal"]) {
        builder[method] = (...args: unknown[]) => {
          calls.push([method, args]);
          return builder;
        };
      }
      builder.maybeSingle = settle;
      builder.then = (resolve: (v: unknown) => unknown, reject: (e: unknown) => unknown) => settle().then(resolve, reject);
      return builder;
    },
  };
  return { client: client as never, calls };
}

const read = (getAdmin: () => never) =>
  readPracticeXpLimits(getAdmin, { studentId: "s1", lessonId: "l1", nowMs: Date.parse("2026-11-18T12:00:00Z") });

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("capPracticeXpInput", () => {
  it("GIVEN counts above a 10 word deck WHEN capped THEN every client count stops at twice the deck", () => {
    expect(capPracticeXpInput({
      cardsReviewed: 9999,
      cardsCorrect: 9999,
      pairsMatched: 500,
      totalPairs: 500,
      wordsSpelled: 500,
      spellingStreak: 500,
      blitzWordsFound: 500,
      blitzMaxCombo: 500,
      vocabularyWordsFound: Array.from({ length: 40 }, (_, i) => `w${i}`),
    }, 10)).toMatchObject({
      cardsReviewed: 20,
      cardsCorrect: 20,
      pairsMatched: 20,
      totalPairs: 20,
      wordsSpelled: 20,
      spellingStreak: 20,
      vocabularyWordsFound: expect.objectContaining({ length: 20 }),
    });
  });

  it("GIVEN a 5 word lesson WHEN a 10 card review repeats its words THEN all 10 count", () => {
    expect(capPracticeXpInput({ cardsReviewed: 10, cardsCorrect: 10 }, 5)).toEqual({ cardsReviewed: 10, cardsCorrect: 10 });
  });

  it("GIVEN no usable word list WHEN capped THEN the fixed ceiling applies", () => {
    expect(capPracticeXpInput({ cardsCorrect: 9999, cardsReviewed: 40 }, null)).toEqual({
      cardsCorrect: PRACTICE_FIXED_COUNT_CEILING,
      cardsReviewed: 40,
    });
  });

  it("GIVEN an honest round inside the deck WHEN capped THEN its counts do not change", () => {
    const round = { cardsReviewed: 8, cardsCorrect: 6, vocabularyWordsFound: ["a", "b"] };
    expect(capPracticeXpInput(round, 10)).toEqual(round);
  });

  it("GIVEN Blitz, which reshuffles the deck WHEN capped THEN its own session cap still governs words found", () => {
    expect(capPracticeXpInput({ blitzWordsFound: 57, blitzMaxCombo: 12 }, 10)).toEqual({ blitzWordsFound: 57, blitzMaxCombo: 12 });
  });
});

describe("allowedPracticeXp", () => {
  it("GIVEN room under the daily cap WHEN awarded THEN the session keeps its XP", () => {
    expect(allowedPracticeXp(200, PRACTICE_DAILY_XP_CAP - 200)).toBe(200);
  });

  it("GIVEN a session that would cross the cap WHEN awarded THEN it earns 0", () => {
    expect(allowedPracticeXp(201, PRACTICE_DAILY_XP_CAP - 200)).toBe(0);
  });

  it("GIVEN a first daily quest in 24 hours WHEN awarded THEN it keeps its XP", () => {
    expect(allowedPracticeXp(220, 0, { type: "daily_quest", questsLast24h: 0 })).toBe(220);
  });

  it("GIVEN a quest already earned in the last 24 hours WHEN another is awarded THEN it earns only the daily base", () => {
    expect(allowedPracticeXp(220, 220, { type: "daily_quest", questsLast24h: 1 })).toBe(EDUCATION_XP_CONFIG.DAILY_PRACTICE_BASE);
  });

  it("GIVEN an earlier quest WHEN a different mode is awarded THEN the quest rule does not touch it", () => {
    expect(allowedPracticeXp(160, 220, { type: "flashcard", questsLast24h: 1 })).toBe(160);
  });

  it("GIVEN the cap WHEN compared with the heaviest real day of 480 XP THEN it is far above it", () => {
    expect(PRACTICE_DAILY_XP_CAP).toBeGreaterThanOrEqual(480 * 20);
  });
});

describe("readPracticeXpLimits", () => {
  it("GIVEN a lesson and earlier sessions WHEN read THEN it returns the deck and the XP of the last 24 hours", async () => {
    const { client, calls } = adminWith(
      { data: { words: [{ word: "a" }, "b", "c"] }, error: null },
      { data: [{ xp_awarded: 100, practice_type: "daily_quest" }, { xp_awarded: 60, practice_type: "flashcard" }], error: null },
    );
    await expect(read(() => client)).resolves.toEqual({ deckSize: 3, xpLast24h: 160, questsLast24h: 1 });
    expect(calls).toContainEqual(["gte", ["completed_at", "2026-11-17T12:00:00.000Z"]]);
    expect(calls).toContainEqual(["gt", ["xp_awarded", 0]]);
  });

  it.each([
    ["the lesson read errors", { data: null, error: { message: "down" } }],
    ["the lesson is missing", { data: null, error: null }],
    ["the word list is empty", { data: { words: [] }, error: null }],
    ["the word list is not a list", { data: { words: "x" }, error: null }],
    ["the lesson read hangs", "hang" as const],
  ])("GIVEN %s WHEN read THEN the deck is unknown and the daily total still counts", async (_name, lesson) => {
    vi.useFakeTimers();
    const { client } = adminWith(lesson, { data: [{ xp_awarded: 70 }], error: null });
    const pending = read(() => client);
    await vi.advanceTimersByTimeAsync(PRACTICE_XP_LIMIT_TIMEOUT_MS);
    await expect(pending).resolves.toEqual({ deckSize: null, xpLast24h: 70, questsLast24h: 0 });
  });

  it("GIVEN the daily read errors WHEN read THEN limits are unknown and it is logged", async () => {
    const { client } = adminWith({ data: { words: ["a"] }, error: null }, { data: null, error: { message: "down" } });
    await expect(read(() => client)).resolves.toBeNull();
    expect(logger.error).toHaveBeenCalled();
  });

  it("GIVEN no service client WHEN read THEN limits are unknown instead of throwing", async () => {
    await expect(read(() => { throw new Error("no key"); })).resolves.toBeNull();
    await expect(read(() => null as never)).resolves.toBeNull();
  });

  it("GIVEN a read that hangs WHEN the time cap passes THEN limits are unknown", async () => {
    vi.useFakeTimers();
    const { client } = adminWith({ data: { words: [] }, error: null }, "hang");
    const pending = read(() => client);
    await vi.advanceTimersByTimeAsync(PRACTICE_XP_LIMIT_TIMEOUT_MS);
    await expect(pending).resolves.toBeNull();
  });
});
