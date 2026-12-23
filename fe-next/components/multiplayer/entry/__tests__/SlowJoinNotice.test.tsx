// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en' }) }));

import { SLOW_JOIN_MS, SlowJoinNotice } from '../SlowJoinNotice';

describe('SlowJoinNotice', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('stays quiet at first, then says it is still trying and offers a way out', () => {
    const onStop = vi.fn();
    render(<SlowJoinNotice onStop={onStop} />);
    act(() => { vi.advanceTimersByTime(SLOW_JOIN_MS - 1); });
    expect(screen.queryByTestId('slow-join-notice')).toBeNull();
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.getByRole('status').textContent).toBe('mpUi.entry.stillJoining');
    fireEvent.click(screen.getByRole('button', { name: 'mpUi.entry.stopJoining' }));
    expect(onStop).toHaveBeenCalledTimes(1);
  });
});
