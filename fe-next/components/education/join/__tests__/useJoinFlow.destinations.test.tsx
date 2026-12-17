import { describe, it, expect, vi, beforeEach } from 'vitest';

// The waiting panel listens on the class socket; no socket in jsdom.
vi.mock('@/hooks/useActiveClassroomGame', () => ({ useActiveClassroomGame: () => ({ activeGame: null, socket: null, isConnected: false, error: null }) }));
vi.mock('../endedJoinCode', () => ({ isEndedJoinCode: async () => false, endedJoinCodeStatus: async () => 'not_ended' }));
import { renderHook, act } from '@testing-library/react';

const { pushMock, joinMock } = vi.hoisted(() => ({
  pushMock: vi.fn(),
  joinMock: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock, replace: vi.fn() }),
  usePathname: () => '/en/student/join',
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en' }),
}));
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'u1' }, loading: false }),
}));
vi.mock('@/hooks/useJoinClassroom', () => ({
  useJoinClassroom: () => ({ joinClassroom: joinMock }),
}));
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/lib/education/telemetry', () => ({ trackEduClassroomJoin: vi.fn(), trackStudentJoinStarted: vi.fn() }));
vi.mock('@/utils/profileStorage', () => ({ setStoredUsername: vi.fn() }));

import { useJoinFlow } from '../useJoinFlow';

const CODE = 'K7MQ2P';

async function submitWith(result: unknown) {
  joinMock.mockResolvedValue(result);
  const hook = renderHook(() => useJoinFlow(CODE));
  await act(async () => {
    hook.result.current.submit('Sam');
    await Promise.resolve();
  });
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
  return hook;
}

describe('useJoinFlow destinations', () => {
  beforeEach(() => {
    pushMock.mockClear();
    joinMock.mockReset();
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: false, json: async () => ({}) })));
  });

  it('a join that resolves to a live game walks into that room with classroom context', async () => {
    await submitWith({ success: true, gameCode: CODE, classroomId: 'c1' });
    expect(pushMock).toHaveBeenCalledWith(`/en/education/live?room=${CODE}`);
  });

  it('a join that resolves to no game stays on the join screen in the waiting state (no navigation)', async () => {
    const hook = await submitWith({ success: true, gameCode: null, classroomId: 'c1' });
    expect(pushMock).not.toHaveBeenCalled();
    expect(hook.result.current.joined).toEqual({ classroomId: 'c1', alreadyMember: false });
  });

  it('a join off a just-ended game waits for the next one, marked as ended', async () => {
    const hook = await submitWith({ success: true, classroomId: 'c1', endedSessionCode: true });
    expect(pushMock).not.toHaveBeenCalled();
    expect(hook.result.current.joined).toEqual({ classroomId: 'c1', alreadyMember: false, endedSession: true });
  });

  it('an ended game that is not tied to a class shows the ended state', async () => {
    const hook = await submitWith({ success: true, endedSessionCode: true });
    expect(pushMock).not.toHaveBeenCalled();
    expect(hook.result.current.ended).toBe(true);
  });

  it('a full classroom stays on the join form with an inline error and never navigates', async () => {
    const hook = await submitWith({ success: false, code: 'STUDENT_LIMIT_REACHED' });
    expect(pushMock).not.toHaveBeenCalled();
    expect(hook.result.current.formErrorKey).toBe('education.student.join.classroomFull');
  });

  it('Given the teacher submits their own class code, When refused, Then the flow holds the class and live room for the own-class screen and never navigates', async () => {
    const hook = await submitWith({ success: false, code: 'TEACHER_OWN_CLASS', classroomId: 'c1', gameCode: 'LIVE01' });
    expect(pushMock).not.toHaveBeenCalled();
    expect(hook.result.current.ownClass).toEqual({ classroomId: 'c1', liveGameCode: 'LIVE01' });
    expect(hook.result.current.formErrorKey).toBeNull();
  });

  it('Given the teacher submits their own class code with no room open, Then the own-class state has no live room', async () => {
    const hook = await submitWith({ success: false, code: 'TEACHER_OWN_CLASS', classroomId: 'c1' });
    expect(hook.result.current.ownClass).toEqual({ classroomId: 'c1', liveGameCode: null });
  });

  it('a rejected code sends the student back to the code field and never navigates', async () => {
    const hook = await submitWith({ success: false, code: 'INVALID_CODE' });
    expect(pushMock).not.toHaveBeenCalled();
    expect(hook.result.current.step).toBe('code');
    expect(hook.result.current.codeErrorKey).toBe('education.student.join.invalidCode');
  });

  it('a network fault shows a retry-able error on the form and never navigates', async () => {
    joinMock.mockRejectedValue(new Error('offline'));
    const hook = renderHook(() => useJoinFlow(CODE));
    await act(async () => {
      hook.result.current.submit('Sam');
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(pushMock).not.toHaveBeenCalled();
    expect(hook.result.current.formErrorKey).toBe('common.error');
  });
});
