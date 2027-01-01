// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { collectWords, findRival, recordLocally, submitRound } from '../settleQuickRound';
import type { ChallengeInfo } from '../useQuickChallenge';
import type { QuickRoundResult } from '../types';

const capture = vi.hoisted(() => vi.fn());
vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: { capture } }));
const updateGuestStatsAfterGame = vi.hoisted(() => vi.fn());
vi.mock('@/utils/guestManager', () => ({ updateGuestStatsAfterGame }));

const result: QuickRoundResult = {
  mode: 'blast', seed: 's', score: 120, perfectScore: 200, scorePct: 60, wordsFound: 2, totalWords: 9, durationMs: 60000,
  words: [{ word: 'cat', score: 3 }, { word: 'horses', score: 9 }],
};
const challenge: ChallengeInfo = { id: 'c1', mode: 'blast', seed: 's', challengerName: 'Noa', challengerScorePct: 40, challengerId: 'u9' };
const reply = (status: number, body: unknown) =>
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: status < 400, status, json: async () => body })));

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});
afterEach(() => vi.unstubAllGlobals());

describe('recordLocally', () => {
  it('reports the best score from before this round', () => {
    expect(recordLocally(result, 'u1').prevBest).toBe(0);
    expect(recordLocally({ ...result, score: 50 }, 'u1').prevBest).toBe(120);
  });

  it('feeds the signup teaser for guests only', () => {
    recordLocally(result, 'u1');
    expect(updateGuestStatsAfterGame).not.toHaveBeenCalled();
    recordLocally(result, null);
    expect(updateGuestStatsAfterGame).toHaveBeenCalledWith({ score: 120, wordCount: 2, longestWord: 'horses' });
  });

  it('gives an empty round no luck roll', () => {
    expect(recordLocally({ ...result, scorePct: 0, score: 0 }, null).outcome.luck).toBeNull();
  });
});

describe('collectWords', () => {
  it('stars the words a guest found for the first time, in any case', () => {
    localStorage.setItem('quick_play_guest_words', JSON.stringify(['horses', 'dog']));
    const { words, total } = collectWords({ ...result, words: [{ word: 'CAT', score: 3 }, { word: 'Horses', score: 9 }] }, null);
    expect(words.map((w) => w.isNew)).toEqual([true, false]);
    expect(total).toBe(3);
  });

  it('claims nothing about a signed-in player, whose words are not stored', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const { words, total } = collectWords(result, 'u1');
    expect(words.map((w) => [w.word, w.isNew])).toEqual([['cat', false], ['horses', false]]);
    expect(total).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe('submitRound', () => {
  const fallback = recordLocally(result, 'u1').outcome;
  const send = () => submitRound(result, { language: 'en', challengeId: undefined, fallback });

  it('falls back to the local outcome when refused, offline or garbled', async () => {
    reply(401, {});
    expect(await send()).toBe(fallback);
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new Error('offline'))));
    expect(await send()).toBe(fallback);
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => Promise.reject(new Error('bad json')) })));
    expect(await send()).toBe(fallback);
  });
});

describe('findRival', () => {
  const beaten = () => capture.mock.calls.filter(([name]) => name === 'quick_play_rival_beaten').map(([, p]) => p.rivalType);

  it('compares round percentages against a challenger', async () => {
    expect(await findRival(result, challenge, 'u1')).toMatchObject({ type: 'challenge', name: 'Noa', theirValue: 40, myValue: 60, userId: 'u9' });
    expect(beaten()).toEqual(['challenge']);
  });

  it('compares weekly points against the weekly rival', async () => {
    reply(200, { rival: { id: 5, username: 'rami', score: '300' }, player: { score: 80 } });
    expect(await findRival(result, null, 'u1')).toMatchObject({ type: 'weekly', name: 'rami', theirValue: 300, myValue: 80, avatarUserId: '5' });
    expect(beaten()).toEqual([]);
  });

  it('is nobody for a guest or when the lookup fails', async () => {
    expect(await findRival(result, null, null)).toBeNull();
    reply(500, {});
    expect(await findRival(result, null, 'u1')).toBeNull();
  });
});
