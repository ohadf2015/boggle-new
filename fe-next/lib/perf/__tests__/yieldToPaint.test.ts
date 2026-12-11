// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { yieldToPaint } from '../yieldToPaint';

describe('yieldToPaint', () => {
  afterEach(() => {
    vi.useRealTimers();
    delete (globalThis as { scheduler?: unknown }).scheduler;
  });

  it('does not run fn on the current turn', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    yieldToPaint(fn);
    expect(fn).not.toHaveBeenCalled();
  });

  it('runs fn on the next macrotask when scheduler.yield is missing', async () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    yieldToPaint(fn);
    await vi.advanceTimersByTimeAsync(0);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('prefers scheduler.yield so the browser can paint before fn', async () => {
    const fn = vi.fn();
    let release: (() => void) | undefined;
    (globalThis as { scheduler?: { yield: () => Promise<void> } }).scheduler = {
      yield: () => new Promise((resolve) => { release = resolve; }),
    };
    yieldToPaint(fn);
    expect(fn).not.toHaveBeenCalled();
    release!();
    await Promise.resolve();
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
