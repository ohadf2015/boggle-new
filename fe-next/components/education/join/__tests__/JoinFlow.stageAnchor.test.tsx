import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

const { mockResolve, mockUseAuth } = vi.hoisted(() => ({ mockResolve: vi.fn(), mockUseAuth: vi.fn() }));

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

  it('GIVEN a returning student whose prompt replaces the name step THEN the stage keeps its reserved height and top-aligned content', () => {
    localStorage.setItem('boggle_username', 'Maya');
    render(<JoinFlow initialCode="ABC123" />);

    const stage = classesOf(screen.getByTestId('join-stage'));
    expect(stage).toContain('justify-start');
    expect(stage.some((c) => /(^|:)justify-center$/.test(c))).toBe(false);
    expect(stage.some((c) => /^min-h-\[min\(100%,/.test(c))).toBe(true);
    expect(stage.some((c) => /^lg:min-h-\[min\(100%,/.test(c))).toBe(true);
  });
});
