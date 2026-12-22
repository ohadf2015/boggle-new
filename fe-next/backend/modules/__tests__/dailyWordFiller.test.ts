import { describe, it, expect, vi, beforeEach } from 'vitest';

const { upserts, state } = vi.hoisted(() => ({
  upserts: [] as Array<Record<string, unknown>>,
  state: { rows: {} as Record<string, unknown[]>, readError: null as string | null },
}));

vi.mock('@/lib/ai-service/client', () => ({
  createServiceClient: () => ({
    from: () => ({
      select: () => {
        let language = '';
        const q = {
          eq: (_c: string, v: string) => { language = v; return q; },
          gte: () => q,
          lte: () => Promise.resolve(
            state.readError === language
              ? { data: null, error: { message: 'timeout' } }
              : { data: state.rows[language] ?? [], error: null },
          ),
        };
        return q;
      },
      upsert: (r: Record<string, unknown>) => { upserts.push(r); return Promise.resolve({ error: null }); },
    }),
  }),
}));
vi.mock('@/lib/dictionary/wiktionaryMeaning', () => ({ fetchWiktionaryMeaning: vi.fn().mockResolvedValue('פירוש') }));

import { FILL_DAYS, runDailyWordFill } from '../dailyWordFiller';
import { DAILY_WORD_LANGUAGES, DAILY_WORD_POOL } from '@/utils/dailyChallenge/dailyWordPool';

const NOW = new Date('2026-12-22T12:00:00Z');

beforeEach(() => { upserts.length = 0; state.rows = {}; state.readError = null; });

describe('runDailyWordFill', () => {
  it('fills the next month in all six languages, starting tomorrow', async () => {
    const summary = await runDailyWordFill(NOW);
    expect(summary).toEqual({ filled: FILL_DAYS * DAILY_WORD_LANGUAGES.length, failures: [] });
    expect(new Set(upserts.map((u) => u.language))).toEqual(new Set(DAILY_WORD_LANGUAGES));
    expect(upserts.every((u) => (u.puzzle_date as string) > '2026-12-22')).toBe(true);
  });

  it('replaces a scraped word with a pool word and drops the board built around it', async () => {
    state.rows.he = [{ puzzle_date: '2026-12-24', target_word: 'מַסּוֹק', override_word: null, override_by: null }];
    await runDailyWordFill(NOW);
    const row = upserts.find((u) => u.language === 'he' && u.puzzle_date === '2026-12-24')!;
    expect(DAILY_WORD_POOL.he).toContain(row.override_word);
    expect(row).toMatchObject({ target_word: row.override_word, override_by: null, grid: null, meaning: 'פירוש', puzzle_number: 360 });
  });

  it('writes nothing for a language it could not read, and still fills the others', async () => {
    state.readError = 'he';
    const summary = await runDailyWordFill(NOW);
    expect(summary?.failures).toEqual(['he: timeout']);
    expect(upserts.some((u) => u.language === 'he')).toBe(false);
    expect(upserts.some((u) => u.language === 'ru')).toBe(true);
  });
});
