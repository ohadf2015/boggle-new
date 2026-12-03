import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useBankOnLeave } from '../useBankOnLeave';

const setup = () => {
  const bankRun = vi.fn().mockResolvedValue(undefined);
  const view = renderHook(({ flush }) => useBankOnLeave(bankRun, flush), {
    initialProps: { flush: vi.fn() },
  });
  return { bankRun, view };
};

describe('useBankOnLeave', () => {
  it('does not bank a live run when the flush callback changes identity mid-game', () => {
    const { bankRun, view } = setup();
    view.rerender({ flush: vi.fn() });
    view.rerender({ flush: vi.fn() });
    expect(bankRun).not.toHaveBeenCalled();
  });

  it('banks once on leave and flushes the latest tower on pagehide', () => {
    const { bankRun, view } = setup();
    const latest = vi.fn();
    view.rerender({ flush: latest });
    window.dispatchEvent(new Event('pagehide'));
    expect(latest).toHaveBeenCalledWith({ keepalive: true });
    bankRun.mockClear();
    view.unmount();
    expect(bankRun).toHaveBeenCalledTimes(1);
  });
});
