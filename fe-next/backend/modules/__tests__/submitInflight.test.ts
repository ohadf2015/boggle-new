import { describe, it, expect, vi, afterEach } from 'vitest';
import { beginSubmit, endSubmit, forgetSubmits, submitsInFlight, whenSubmitsSettled } from '../submitInflight';

afterEach(() => {
  vi.useRealTimers();
  forgetSubmits('s1');
});

describe('submitInflight', () => {
  it('resolves at once when nothing is in flight', async () => {
    await expect(whenSubmitsSettled('s1')).resolves.toBeUndefined();
  });

  it('waits until every in-flight submit has ended', async () => {
    beginSubmit('s1');
    beginSubmit('s1');
    let done = false;
    const p = whenSubmitsSettled('s1').then(() => { done = true; });
    endSubmit('s1');
    await Promise.resolve();
    expect(done).toBe(false);
    expect(submitsInFlight('s1')).toBe(1);
    endSubmit('s1');
    await p;
    expect(done).toBe(true);
    expect(submitsInFlight('s1')).toBe(0);
  });

  it('gives up after the cap so a stuck submit never blocks a resync forever', async () => {
    vi.useFakeTimers();
    beginSubmit('s1');
    let done = false;
    const p = whenSubmitsSettled('s1', 500).then(() => { done = true; });
    await vi.advanceTimersByTimeAsync(499);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await p;
    expect(done).toBe(true);
  });

  it('releases waiters when the socket goes away', async () => {
    beginSubmit('s1');
    const p = whenSubmitsSettled('s1');
    forgetSubmits('s1');
    await expect(p).resolves.toBeUndefined();
    expect(submitsInFlight('s1')).toBe(0);
  });
});
