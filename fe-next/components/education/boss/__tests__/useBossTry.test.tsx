import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';

const { mockMaybeSingle } = vi.hoisted(() => ({ mockMaybeSingle: vi.fn() }));
vi.mock('@/utils/supabase/client', () => {
  const q = { select: () => q, eq: () => q, maybeSingle: mockMaybeSingle };
  return { createClient: () => ({ from: () => q }) };
});

import { useBossTry } from '../useBossTry';

describe('useBossTry — has this teacher spent the free try of this boss', () => {
  beforeEach(() => vi.clearAllMocks());

  it('Given no row, Then the try is unused', async () => {
    mockMaybeSingle.mockResolvedValue({ data: null, error: null });
    const { result } = renderHook(() => useBossTry('msGrammar'));
    expect(result.current.tries).toEqual({ status: 'loading' });
    await waitFor(() => expect(result.current.tries).toEqual({ status: 'ready', usedAt: null }));
  });

  it('Given a row, Then it reports when the try was used', async () => {
    mockMaybeSingle.mockResolvedValue({ data: { used_at: '2026-11-03T10:00:00Z' }, error: null });
    const { result } = renderHook(() => useBossTry('msGrammar'));
    await waitFor(() => expect(result.current.tries).toEqual({ status: 'ready', usedAt: '2026-11-03T10:00:00Z' }));
  });

  it('Given the read fails, Then it says error, and a retry reads again', async () => {
    mockMaybeSingle.mockResolvedValueOnce({ data: null, error: { message: 'down' } }).mockResolvedValueOnce({ data: null, error: null });
    const { result } = renderHook(() => useBossTry('msGrammar'));
    await waitFor(() => expect(result.current.tries).toEqual({ status: 'error' }));
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.tries).toEqual({ status: 'ready', usedAt: null }));
  });
});
