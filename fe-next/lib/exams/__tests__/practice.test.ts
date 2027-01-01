import { describe, expect, it } from 'vitest';
import { buildBank } from '../bank';
import { memoryKey, nextPractice, reviewAnswer, skillProfile, type PastAnswer } from '../practice';
import { fakeEntries } from './fakeBank';

const bank = buildBank(fakeEntries(6), 'full');
const TODAY = '2027-01-02';
const of = (pool: string, type: string, skill: string) => [...bank.items.values()].filter((i) => i.pool === pool && i.type === type && i.skill === skill);
const answers = (skill: string, correct: boolean, n: number): PastAnswer[] => of('practice', 'rs', skill).slice(0, n).map((i) => ({ itemId: i.id, correct }));
const base = { bank, pool: 'practice' as const, past: [] as PastAnswer[], memory: new Map(), today: TODAY };

describe('exam practice', () => {
  it('finds the weak skill', () => {
    const { skills } = skillProfile(bank, [...answers('cause', true, 10), ...answers('negation', false, 10)]);
    const gap = (s: string) => skills.find((x) => x.skill === s)!.gap;
    expect(gap('negation')).toBeGreaterThan(0.2);
    expect(gap('cause')).toBeLessThan(0);
    expect(gap('vocab')).toBe(0);
  });

  it('asks the weak skill more often than the strong one', () => {
    const past = [...answers('cause', true, 12), ...answers('negation', false, 12)];
    const count: Record<string, number> = {};
    for (let n = 0; n < 300; n++) {
      const pick = nextPractice({ ...base, past, seed: `p${n}`, only: 'rs' })!;
      count[pick.skill] = (count[pick.skill] ?? 0) + 1;
    }
    expect(count.negation).toBeGreaterThan(2 * (count.cause ?? 0));
  });

  it('only ever serves the practice pool, and not what was just shown', () => {
    const recent = new Set(of('practice', 'sc', 'vocab').map((i) => i.id));
    for (let n = 0; n < 100; n++) {
      const pick = nextPractice({ ...base, seed: `q${n}`, recent })!;
      for (const id of pick.itemIds) {
        expect(bank.items.get(id)!.pool).toBe('practice');
        expect(recent.has(id)).toBe(false);
      }
    }
  });

  it('brings a missed word back the next day, in a different sentence', () => {
    const [item] = of('practice', 'sc', 'vocab');
    const state = reviewAnswer(null, false, TODAY)!;
    const memory = new Map([[memoryKey(item), state]]);
    const past = [{ itemId: item.id, correct: false }];
    expect(nextPractice({ ...base, past, memory, seed: 'a' })!.reason).not.toBe('review');
    const pick = nextPractice({ ...base, past, memory, seed: 'a', today: '2027-01-03' })!;
    expect(pick.reason).toBe('review');
    expect(pick.itemIds).not.toContain(item.id);
    expect(memoryKey(bank.items.get(pick.itemIds[0])!)).toBe(memoryKey(item));
  });

  it('schedules nothing for a thing the student just knew, and stretches the gap after right reviews', () => {
    expect(reviewAnswer(null, true, TODAY)).toBeNull();
    let state = reviewAnswer(null, false, TODAY)!;
    const gaps: number[] = [];
    for (let n = 0; n < 4; n++) {
      state = reviewAnswer(state, true, state.nextReviewDate)!;
      gaps.push(state.interval);
    }
    expect(gaps[3]).toBeGreaterThan(gaps[0]);
  });

  it('ends quietly when there is nothing left to show', () => {
    expect(nextPractice({ ...base, seed: 'z', recent: new Set(bank.items.keys()) })).toBeNull();
  });
});
