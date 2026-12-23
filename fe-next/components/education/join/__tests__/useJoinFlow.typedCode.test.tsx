import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';

const { joinMock } = vi.hoisted(() => ({ joinMock: vi.fn(async () => ({ success: true, gameCode: 'K7MQ2P' })) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => '/en/join' }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en' }) }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'u1' }, loading: false }) }));
vi.mock('@/hooks/useJoinClassroom', () => ({ useJoinClassroom: () => ({ joinClassroom: joinMock }) }));
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/lib/education/telemetry', () => ({ trackEduClassroomJoin: vi.fn(), trackStudentJoinStarted: vi.fn(), trackJoinCodeStepRefused: vi.fn() }));
vi.mock('@/utils/profileStorage', () => ({ setStoredUsername: vi.fn() }));

import { joinCodeBoxHref } from '@/lib/navigation/eduExitTargets';
import { useJoinFlow } from '../useJoinFlow';

describe('a pupil who stopped a slow join', () => {
  it('is at the code box with the code kept, not joined again until they ask', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, json: async () => ({}) })));
    const room = new URLSearchParams(joinCodeBoxHref('en', 'K7MQ2P').split('?')[1]).get('room') ?? '';
    const hook = renderHook(() => useJoinFlow('', undefined, false, room));
    await act(async () => { await new Promise((r) => setTimeout(r, 20)); });
    expect(hook.result.current).toMatchObject({ step: 'code', code: 'K7MQ2P' });
    expect(joinMock).not.toHaveBeenCalled();

    act(() => hook.result.current.advance());
    await act(async () => { hook.result.current.submit(); });
    expect(joinMock).toHaveBeenCalledTimes(1);
  });
});
