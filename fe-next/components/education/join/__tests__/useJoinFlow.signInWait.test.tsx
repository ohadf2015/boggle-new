import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

const { pushMock, signIn, trackJoin, trackStarted } = vi.hoisted(() => ({
  pushMock: vi.fn(),
  signIn: vi.fn(),
  trackJoin: vi.fn(),
  trackStarted: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock, replace: vi.fn() }),
  usePathname: () => '/en/student/join',
}));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en' }) }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: null, loading: false }) }));
vi.mock('@/utils/supabase/client', () => ({ createClient: () => ({ auth: { signInAnonymously: signIn } }) }));
vi.mock('@/lib/education/joinGuestPreflight', () => ({ runGuestJoinPreflight: async () => null }));
vi.mock('@/lib/education/guestStudent', async (original) => ({
  ...(await original<typeof import('@/lib/education/guestStudent')>()),
  waitForProfile: async () => true,
}));
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/lib/education/telemetry', () => ({ trackEduClassroomJoin: trackJoin, trackStudentJoinStarted: trackStarted }));
vi.mock('@/utils/profileStorage', () => ({ setStoredUsername: vi.fn() }));

import { useJoinFlow } from '../useJoinFlow';

const CODE = 'K7MQ2P';
const refused = { data: { user: null, session: null }, error: { status: 429, code: 'over_request_rate_limit', message: 'Request rate limit reached' } };
const ok = { data: { user: { id: 'g1' }, session: { access_token: 'tok' } }, error: null };
const joinPosts = () => vi.mocked(fetch).mock.calls.filter(([url]) => String(url) === '/api/education/classroom/join');

async function submitAsGuest() {
  const hook = renderHook(() => useJoinFlow(CODE));
  await act(async () => {
    hook.result.current.submit('Sam');
    await vi.advanceTimersByTimeAsync(0);
  });
  return hook;
}

describe('a class that uses up the guest sign-ins', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    signIn.mockReset();
    vi.stubGlobal('fetch', vi.fn(async (url: string) =>
      String(url) === '/api/education/classroom/join'
        ? { ok: true, status: 200, json: async () => ({ classroomId: 'c1', gameCode: CODE }) }
        : { ok: false, status: 503, json: async () => ({}) }));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('says it is waiting, then walks the student in without another tap', async () => {
    signIn.mockResolvedValueOnce(refused).mockResolvedValue(ok);
    const hook = await submitAsGuest();
    expect(hook.result.current.isWaiting).toBe(true);
    expect(hook.result.current.formErrorKey).toBeNull();

    await act(async () => { await vi.advanceTimersByTimeAsync(10_000); });
    expect(pushMock).toHaveBeenCalledWith(`/en/education/live?room=${CODE}`);
    expect(hook.result.current.isWaiting).toBe(false);
    expect(trackStarted).toHaveBeenCalledTimes(1);
  });

  it('going back to the code ends the wait: no later sign-in, no join, no error left behind', async () => {
    signIn.mockResolvedValueOnce(refused).mockResolvedValue(ok);
    const hook = await submitAsGuest();
    await act(async () => { hook.result.current.backToCode(); await vi.advanceTimersByTimeAsync(60_000); });
    expect(signIn).toHaveBeenCalledTimes(1);
    expect(joinPosts()).toHaveLength(0);
    expect(hook.result.current).toMatchObject({ isWaiting: false, isSubmitting: false, formErrorKey: null, step: 'code' });
  });

  it('leaving the page ends the wait', async () => {
    signIn.mockResolvedValueOnce(refused).mockResolvedValue(ok);
    const hook = await submitAsGuest();
    hook.unmount();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(signIn).toHaveBeenCalledTimes(1);
    expect(joinPosts()).toHaveLength(0);
  });

  it('a new name during the wait frees the button and is the one that joins', async () => {
    signIn.mockResolvedValueOnce(refused).mockResolvedValue(ok);
    const hook = await submitAsGuest();
    await act(async () => { hook.result.current.setName('Noa'); await vi.advanceTimersByTimeAsync(0); });
    expect(hook.result.current.canSubmit).toBe(true);
    await act(async () => { hook.result.current.submit(); await vi.advanceTimersByTimeAsync(0); });
    expect(joinPosts()).toHaveLength(1);
    expect(JSON.parse(String(joinPosts()[0][1]?.body)).guestName).toBe('Noa');
  });

  it('a full class is still said when the name was edited after sign-in got through', async () => {
    signIn.mockResolvedValueOnce(refused).mockResolvedValue(ok);
    let answer: (r: unknown) => void = () => {};
    vi.mocked(fetch).mockImplementation((async (url: string) =>
      String(url) === '/api/education/classroom/join'
        ? new Promise((resolve) => { answer = resolve; })
        : { ok: false, status: 503, json: async () => ({}) }) as never);
    const hook = await submitAsGuest();
    await act(async () => { await vi.advanceTimersByTimeAsync(10_000); });
    expect(joinPosts()).toHaveLength(1);
    await act(async () => {
      hook.result.current.setName('Noa');
      answer({ ok: false, status: 403, json: async () => ({ error: 'STUDENT_LIMIT_REACHED' }) });
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(hook.result.current.formErrorKey).toBe('education.student.join.classroomFull');
  });

  it.each([
    ['guest_sign_in:rate_limited', refused, 20 * 60_000],
    ['guest_sign_in:other', { data: {}, error: { status: 500, message: 'Database error for Sam' } }, 0],
  ])('a sign-in that never works is reported as %s and shows an error', async (tag, answer, time) => {
    signIn.mockResolvedValue(answer);
    const hook = await submitAsGuest();
    await act(async () => { await vi.advanceTimersByTimeAsync(time); });
    expect(trackJoin).toHaveBeenCalledWith(expect.objectContaining({ result: 'server_error', serverErrorDetail: tag }));
    expect(JSON.stringify(trackJoin.mock.calls)).not.toMatch(/Request rate|Database error/);
    expect(hook.result.current.formErrorKey).toBe('common.error');
  });
});
