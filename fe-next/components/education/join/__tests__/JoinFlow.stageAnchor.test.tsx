import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

const { mockResolve, mockUseAuth } = vi.hoisted(() => ({ mockResolve: vi.fn(), mockUseAuth: vi.fn() }));

// The waiting panel listens on the class socket; no socket in jsdom.
vi.mock('@/hooks/useActiveClassroomGame', () => ({ useActiveClassroomGame: () => ({ activeGame: null, socket: null, isConnected: false, error: null }) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, dir: 'ltr', language: 'en' }),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: mockUseAuth }));
vi.mock('@/hooks/useJoinClassroom', () => ({ useJoinClassroom: () => ({ joinClassroom: vi.fn() }) }));
vi.mock('@/lib/education/telemetry', () => ({ trackEduClassroomJoin: vi.fn(), trackStudentJoinStarted: vi.fn() }));
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));
vi.mock('../joinTarget', () => ({ resolveJoinTarget: mockResolve }));

import JoinFlow from '../JoinFlow';

const classesOf = (el: HTMLElement) => el.className.split(/\s+/);

describe('<JoinFlow> stage stays put when the step under the header changes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockUseAuth.mockReturnValue({ user: null, loading: false });
    mockResolve.mockResolvedValue({ verdict: 'game', label: 'Room 5', gameCode: 'ABC123' });
  });

  it('GIVEN a step that lands later is shorter (returning prompt) or taller (room locked) THEN the stage top is fixed by the viewport, not by its content', () => {
    localStorage.setItem('boggle_username', 'Maya');
    render(<JoinFlow initialCode="ABC123" />);

    const stage = classesOf(screen.getByTestId('join-stage'));
    expect(stage).toContain('justify-start');
    expect(stage.some((c) => /(^|:)justify-center$/.test(c))).toBe(false);
    expect(stage.some((c) => /(^|:)my-auto$/.test(c))).toBe(false);
    for (const bp of ['', 'lg:', 'tv:']) {
      expect(stage.some((c) => c.startsWith(`${bp}mt-[max(0px,calc((100dvh`))).toBe(true);
    }
  });
});
