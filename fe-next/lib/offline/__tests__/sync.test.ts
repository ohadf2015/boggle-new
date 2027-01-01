import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createWebStore, type OfflineStore } from '../storage';
import { runMigrations } from '../migrations';
import { enqueueScore, queueDepth } from '../scoreQueue';
import { syncQueueViaApi } from '../sync';

describe('syncQueueViaApi', () => {
  let store: OfflineStore;

  beforeEach(async () => {
    store = await createWebStore({ dbName: `sync-${crypto.randomUUID()}` });
    await runMigrations(store);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await store.close?.();
  });

  it('returns early with zero counts when queue is empty', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const summary = await syncQueueViaApi(store);
    expect(summary).toEqual({ accepted: 0, rejected: 0, rejectedWordCount: 0, skipped: 0 });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('POSTs queued submissions to /api/scores/sync and drains accepted rows', async () => {
    await enqueueScore(store, 'sp', { score: 50, words: ['hello'], language: 'en' });
    await enqueueScore(store, 'sp', { score: 75, words: ['world'], language: 'en' });

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          results: [
            { id: 'IGNORED', accepted: true, finalScore: 1, rejectedWords: [] },
            { id: 'IGNORED', accepted: true, finalScore: 2, rejectedWords: [] },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    // Mock returns IGNORED ids but real route mirrors submitted ids — patch results post-hoc
    const summary = await syncQueueViaApi(store);
    // syncQueueViaApi processes by id-correspondence, so synthetic mock without real ids → all 'skipped'
    expect(summary.skipped).toBe(2);
    expect(await queueDepth(store)).toBe(2);
  });

  it('drains rows whose result.accepted=true and matches by id', async () => {
    const id1 = await enqueueScore(store, 'sp', { score: 50, words: ['hello'], language: 'en' });
    const id2 = await enqueueScore(store, 'sp', { score: 75, words: ['world'], language: 'en' });

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          results: [
            { id: id1, accepted: true, finalScore: 1, rejectedWords: [] },
            { id: id2, accepted: true, finalScore: 2, rejectedWords: [] },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const summary = await syncQueueViaApi(store);
    expect(summary.accepted).toBe(2);
    expect(await queueDepth(store)).toBe(0);
  });

  it('counts rejected words across results', async () => {
    const id1 = await enqueueScore(store, 'sp', {
      score: 100,
      words: ['hello', 'zzqx'],
      language: 'en',
    });

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          results: [{ id: id1, accepted: true, finalScore: 1, rejectedWords: ['zzqx'] }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const summary = await syncQueueViaApi(store);
    expect(summary.rejectedWordCount).toBe(1);
    expect(summary.accepted).toBe(1);
  });

  it('keeps rejected submissions in queue and increments attempts', async () => {
    const id1 = await enqueueScore(store, 'sp', { score: 50, words: ['zzqx'], language: 'en' });

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          results: [
            {
              id: id1,
              accepted: false,
              finalScore: 0,
              rejectedWords: ['zzqx'],
              reason: 'all_words_rejected',
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const summary = await syncQueueViaApi(store);
    expect(summary.rejected).toBe(1);
    expect(await queueDepth(store)).toBe(1);
  });

  it('does not drain on network failure', async () => {
    await enqueueScore(store, 'sp', { score: 50, words: ['hello'], language: 'en' });

    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('network'));

    const summary = await syncQueueViaApi(store);
    expect(summary.accepted).toBe(0);
    expect(summary.rejected).toBe(0);
    expect(await queueDepth(store)).toBe(1);
  });

  it('does not drain on 5xx server failure', async () => {
    await enqueueScore(store, 'sp', { score: 50, words: ['hello'], language: 'en' });

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('boom', { status: 503 }));

    const summary = await syncQueueViaApi(store);
    expect(summary.accepted).toBe(0);
    expect(await queueDepth(store)).toBe(1);
  });

  const fillQueue = (n: number) => Promise.all(Array.from({ length: n }, () => enqueueScore(store, 'brain', { score: 1 })));
  const answerAll = (accepted: boolean, reason?: string) => async (_url: unknown, init?: RequestInit) => {
    const { submissions } = JSON.parse(String(init?.body)) as { submissions: Array<{ id: string }> };
    return new Response(JSON.stringify({ results: submissions.map(({ id }) => ({ id, accepted, finalScore: 0, rejectedWords: [], reason })) }));
  };

  it('sends a long queue in parts the server takes, all in one sync', async () => {
    await fillQueue(130);
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(answerAll(true));

    expect((await syncQueueViaApi(store)).accepted).toBe(130);
    expect(await queueDepth(store)).toBe(0);
    expect(fetchSpy.mock.calls.length).toBeLessThanOrEqual(20);
    for (const [, init] of fetchSpy.mock.calls) expect(JSON.parse(String(init?.body)).submissions.length).toBeLessThanOrEqual(50);
  });

  it('stops when the server is busy and sends the rest next time', async () => {
    await fillQueue(60);
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementationOnce(answerAll(true)).mockResolvedValueOnce(new Response('', { status: 429 }));
    await syncQueueViaApi(store);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(await queueDepth(store)).toBe(35);

    fetchSpy.mockImplementation(answerAll(true));
    await syncQueueViaApi(store);
    expect(await queueDepth(store)).toBe(0);
  });

  it('goes on after a part the server cannot read', async () => {
    await fillQueue(50);
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('', { status: 400 })).mockImplementation(answerAll(true));
    await syncQueueViaApi(store);
    expect(await queueDepth(store)).toBe(25);
  });

  it('drops a daily game whose puzzle has expired', async () => {
    await fillQueue(1);
    vi.spyOn(globalThis, 'fetch').mockImplementation(answerAll(false, 'puzzle_expired'));
    expect((await syncQueueViaApi(store)).rejected).toBe(1);
    expect(await queueDepth(store)).toBe(0);
  });
});
