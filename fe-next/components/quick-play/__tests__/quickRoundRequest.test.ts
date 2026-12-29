// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { recordGuestRound } from '@/lib/quickPlay/guestProgress';
import { COACH_SEED_PREFIX } from '@/shared/utils/coachBoard';
import { weeklySeed } from '@/shared/utils/weeklyTheme';
import { isFirstRound, pickBoard, requestRound } from '../quickRoundRequest';
import type { ChallengeInfo } from '../useQuickChallenge';

const challenge: ChallengeInfo = {
  id: '',
  mode: 'word-hunt',
  seed: 'friend-1',
  challengerName: 'Noa',
  challengerScorePct: 40,
  challengerId: null,
};
const board = { mode: 'blast' as const, seed: undefined };
const round = { mode: 'blast', seed: 's', language: 'en', durationSec: 60, grid: [['a']], totalWords: 3, perfectScore: 9 };
const reply = (status: number, body: unknown) =>
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: status < 400, status, json: async () => body })));

beforeEach(() => localStorage.clear());
afterEach(() => vi.unstubAllGlobals());

describe('pickBoard', () => {
  it("plays the friend's board whatever the player picked", () => {
    expect(pickBoard('blast', { challenge, language: 'en' })).toEqual({ mode: 'word-hunt', seed: 'friend-1' });
  });

  it('always plays classic on the coached and weekly boards', () => {
    const coached = pickBoard('blast', { challenge: null, variant: 'coach', language: 'en' });
    expect(coached.mode).toBe('classic');
    expect(coached.seed!.startsWith(COACH_SEED_PREFIX)).toBe(true);
    expect(pickBoard('blast', { challenge: null, variant: 'weekly', language: 'en' })).toEqual({ mode: 'classic', seed: weeklySeed() });
  });

  it('leaves the seed to the server for a plain pick', () => {
    expect(pickBoard('wheel-rush', { challenge: null, language: 'en' })).toEqual({ mode: 'wheel-rush', seed: undefined });
  });
});

describe('requestRound', () => {
  const ask = () => requestRound(board, { language: 'en', firstRound: false });

  it('returns the round', async () => {
    reply(200, round);
    expect(await ask()).toEqual({ round });
  });

  it('names what went wrong instead of throwing', async () => {
    reply(429, {});
    expect(await ask()).toEqual({ failure: { reason: 'http', status: 429 } });
    reply(200, { ...round, grid: undefined });
    expect(await ask()).toEqual({ failure: { reason: 'invalid_payload' } });
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new Error('offline'))));
    expect(await ask()).toEqual({ failure: { reason: 'network' } });
  });
});

describe('isFirstRound', () => {
  it('is true only before the first finished round, on a board nobody chose', () => {
    expect(isFirstRound(null)).toBe(true);
    expect(isFirstRound(null, 'weekly')).toBe(true);
    expect(isFirstRound(null, 'coach')).toBe(false);
    expect(isFirstRound(challenge)).toBe(false);
    recordGuestRound({ mode: 'blast', scorePct: 10, score: 5 });
    expect(isFirstRound(null)).toBe(false);
  });
});
