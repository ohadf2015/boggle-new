import { describe, it, expect } from 'vitest';
import { addDays, planDailyWords, type StoredDailyWord } from '../planDailyWords';
import { DAILY_WORD_POOL } from '@/utils/dailyChallenge/dailyWordPool';

const TODAY = '2026-12-22';
const row = (date: string, word: string, chosenByHuman = false): StoredDailyWord => ({ date, word, chosenByHuman });
const plan = (stored: StoredDailyWord[], days = 7) => planDailyWords({ language: 'he', today: TODAY, days, stored });

describe('planDailyWords', () => {
  it('fills every empty day after today with a pool word', () => {
    const planned = plan([]);
    expect(planned.map((p) => p.date)).toEqual(Array.from({ length: 7 }, (_, i) => addDays(TODAY, i + 1)));
    for (const p of planned) expect(DAILY_WORD_POOL.he).toContain(p.word);
  });

  it('replaces scraped words, unplayable ones included', () => {
    const planned = plan([row('2026-12-23', 'אלמוני'), row('2026-12-24', 'מַסּוֹק'), row('2026-12-28', 'פנימיות')]);
    expect(planned.map((p) => p.date)).toEqual(expect.arrayContaining(['2026-12-23', '2026-12-24', '2026-12-28']));
  });

  it('never touches today, past days, an admin choice, or a day that already has a pool word', () => {
    const planned = plan([
      row('2026-12-20', 'געשיות'),
      row(TODAY, 'געשיות'),
      row('2026-12-23', 'געשיות', true),
      row('2026-12-24', DAILY_WORD_POOL.he[0]),
    ]);
    expect(planned.map((p) => p.date)).toEqual(['2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29']);
  });

  it('gives the same plan every time, and nothing to do once applied', () => {
    const planned = plan([], 30);
    expect(plan([], 30)).toEqual(planned);
    expect(plan(planned.map((p) => row(p.date, p.word)), 30)).toEqual([]);
  });

  it('does not repeat a word within a year, counting past days and days booked later', () => {
    const past = DAILY_WORD_POOL.he.slice(0, 200).map((w, i) => row(addDays(TODAY, -i - 1), w));
    const later = DAILY_WORD_POOL.he.slice(200, 260).map((w, i) => row(addDays(TODAY, 40 + i), w));
    const words = plan([...past, ...later], 30).map((p) => p.word);
    expect(new Set(words).size).toBe(30);
    expect(words.filter((w) => DAILY_WORD_POOL.he.indexOf(w) < 260)).toEqual([]);
  });

  it('brings back the word unused for longest when the pool runs out', () => {
    const past = DAILY_WORD_POOL.he.map((w, i) => row(addDays(TODAY, -i), w)).filter((r) => r.date > addDays(TODAY, -365));
    const used = new Set(past.map((r) => r.word));
    const rest = DAILY_WORD_POOL.he.filter((w) => !used.has(w)).map((w, i) => row(addDays(TODAY, -10 - i), w));
    const [first] = plan([...past, ...rest], 1);
    expect(first.word).toBe(DAILY_WORD_POOL.he[364]);
  });

  it('does not walk the pool in alphabetical order', () => {
    const words = planDailyWords({ language: 'en', today: TODAY, days: 30, stored: [] }).map((p) => p.word);
    expect(new Set(words.map((w) => w[0])).size).toBeGreaterThan(8);
    const rising = words.filter((w, i) => i > 0 && w > words[i - 1]).length;
    expect(rising).toBeLessThan(22);
  });
});
