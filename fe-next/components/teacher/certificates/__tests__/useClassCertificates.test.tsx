import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { ROUND_FIXTURE } from '@/components/teacher/rounds/roundFixture';

const refreshEntitlement = vi.fn();
const pro = { hasPro: false, known: true, loading: false, refresh: refreshEntitlement };
const fetchWithAuth = vi.fn();
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en' }) }));
vi.mock('@/hooks/useRecentClassroomGames', () => ({
  useRecentClassroomGames: () => ({ games: [{ ...ROUND_FIXTURE, players: [...ROUND_FIXTURE.players, { studentId: 's4', name: 'Leo', score: 40, lessonWordsFound: [], lessonWordsMissed: ['brave'], accuracyPct: 0 }] }], isLoading: false, error: null, refresh: vi.fn() }),
}));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => pro }));
vi.mock('@/utils/authFetch', () => ({ fetchWithAuth: (...a: unknown[]) => fetchWithAuth(...a) }));
vi.mock('@/lib/supabase', () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { name: '7A' } }) }) }) }) },
}));

import { useClassCertificates } from '../useClassCertificates';

const CLASS = '11111111-1111-4111-8111-111111111111';

describe('useClassCertificates', () => {
  beforeEach(() => {
    fetchWithAuth.mockReset();
    refreshEntitlement.mockReset();
    Object.assign(pro, { hasPro: false, known: true, loading: false });
  });

  it('given a free teacher, when the sheet loads, then the podium comes from the game and the Pro route is never called', async () => {
    const { result } = renderHook(() => useClassCertificates(CLASS, 'FIX001'));
    await waitFor(() => expect(result.current.className).toBe('7A'));
    expect(result.current.status).toBe('ready');
    expect(result.current.view?.podium).toHaveLength(3);
    expect(result.current.view?.locked).toBe(true);
    expect(fetchWithAuth).not.toHaveBeenCalled();
  });

  it('given a Pro teacher, when the sheet loads, then the whole-class set comes from the server route', async () => {
    Object.assign(pro, { hasPro: true });
    const certificates = [{ studentId: 's1', name: 'Maya', award: 'champion', stat: { kind: 'score', value: 420 } }];
    fetchWithAuth.mockResolvedValue({ ok: true, json: async () => ({ ok: true, certificates }) });
    const { result } = renderHook(() => useClassCertificates(CLASS, 'FIX001'));
    await waitFor(() => expect(result.current.view?.classSet).toEqual(certificates));
    expect(fetchWithAuth.mock.calls[0][0]).toContain(`/api/education/classroom/${CLASS}/certificates?game=FIX001`);
  });

  it('given the Pro route fails, when the sheet loads, then the free set stays and it reports the failure', async () => {
    Object.assign(pro, { hasPro: true });
    fetchWithAuth.mockResolvedValue({ ok: false, json: async () => ({}) });
    const { result } = renderHook(() => useClassCertificates(CLASS, 'FIX001'));
    await waitFor(() => expect(result.current.view?.classFailed).toBe(true));
    expect(result.current.view?.podium).toHaveLength(3);
  });

  it('given a game code the class never played, when the sheet loads, then it is missing', () => {
    const { result } = renderHook(() => useClassCertificates(CLASS, 'NOPE'));
    expect(result.current.status).toBe('missing');
    expect(result.current.view).toBeNull();
  });

  it('given the server says 402 while the client believed Pro, then it refreshes the entitlement and keeps the podium set', async () => {
    Object.assign(pro, { hasPro: true });
    fetchWithAuth.mockResolvedValue({ ok: false, status: 402, json: async () => ({}) });
    const { result } = renderHook(() => useClassCertificates(CLASS, 'FIX001'));
    await waitFor(() => expect(refreshEntitlement).toHaveBeenCalled());
    expect(result.current.view?.classFailed).toBe(false);
    expect(result.current.view?.podium).toHaveLength(3);
  });
});
