import { beforeEach, describe, expect, it, vi } from 'vitest';

const logError = vi.hoisted(() => vi.fn());
vi.mock('@/utils/logger', () => ({ default: { error: logError, warn: vi.fn(), log: vi.fn() } }));

import { startFreeFromApp } from '../appFreeStart';

const APP_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36 LexiClashApp/1';
const CHROME_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36';

type Answer = { error: null | { message: string } };
let answers: Array<Answer | Error> = [];
const upsert = vi.fn(async (_row: unknown, _options: unknown): Promise<Answer> => {
  const next = answers.shift() ?? { error: null };
  if (next instanceof Error) throw next;
  return next;
});
const from = vi.fn((_table: string) => ({ upsert }));
const db = { from } as never;

describe('startFreeFromApp', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    answers = [];
  });

  it('gives a teacher signing up in the Android app the free plan, with no end date', async () => {
    expect(await startFreeFromApp(db, 't1', APP_UA)).toBe('started');
    expect(from).toHaveBeenCalledWith('teacher_free_plan_keepers');
    expect(upsert).toHaveBeenCalledTimes(1);
    expect(upsert).toHaveBeenCalledWith({ user_id: 't1' }, { onConflict: 'user_id', ignoreDuplicates: true });
  });

  it('writes nothing for a browser, on the phone included, or for a request with no user agent', async () => {
    for (const ua of [CHROME_UA, '', null, undefined]) {
      expect(await startFreeFromApp(db, 't1', ua)).toBe('not_app');
    }
    expect(from).not.toHaveBeenCalled();
  });

  it('tries once more after a failed write', async () => {
    answers = [{ error: { message: 'timeout' } }];
    expect(await startFreeFromApp(db, 't1', APP_UA)).toBe('started');
    expect(upsert).toHaveBeenCalledTimes(2);
    answers = [new Error('socket hang up')];
    expect(await startFreeFromApp(db, 't1', APP_UA)).toBe('started');
  });

  it('says so, and logs it, when both writes fail', async () => {
    answers = [{ error: { message: 'down' } }, new Error('still down')];
    expect(await startFreeFromApp(db, 't1', APP_UA)).toBe('failed');
    expect(upsert).toHaveBeenCalledTimes(2);
    expect(logError).toHaveBeenCalled();
  });
});
