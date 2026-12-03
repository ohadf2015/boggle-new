import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';

const session = vi.hoisted(() => ({ has: false }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: null, loading: true }) }));
vi.mock('@/utils/onboardingStorage', () => ({ hasSupabaseSession: () => session.has }));

import { useDailyPlayedStatus, __resetDailyPlayedStatusStore } from '../useDailyPlayedStatus';

describe('useDailyPlayedStatus while auth is deferred', () => {
  beforeEach(() => {
    __resetDailyPlayedStatusStore();
    localStorage.clear();
  });

  it('a device with no saved session is answered as a guest, not left loading', () => {
    session.has = false;
    expect(renderHook(() => useDailyPlayedStatus()).result.current.loading).toBe(false);
  });

  it('a saved session still waits for auth', () => {
    session.has = true;
    expect(renderHook(() => useDailyPlayedStatus()).result.current.loading).toBe(true);
  });
});
