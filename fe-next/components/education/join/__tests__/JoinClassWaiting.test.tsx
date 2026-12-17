import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

const { mockReplace, mockActiveGame, mockCapture } = vi.hoisted(() => ({
  mockReplace: vi.fn(),
  mockActiveGame: vi.fn(),
  mockCapture: vi.fn(),
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: mockReplace }) }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'he', dir: 'rtl' }),
}));
vi.mock('@/hooks/useActiveClassroomGame', () => ({
  useActiveClassroomGame: () => ({ activeGame: mockActiveGame(), socket: null, isConnected: true, error: null }),
}));
vi.mock('@/lib/education/telemetryCore', () => ({ safeCapture: mockCapture }));
vi.mock('../JoinNextAssignmentCta', () => ({
  JoinNextAssignmentCta: ({ classroomId }: { classroomId: string }) => <a data-testid="next-assignment">{classroomId}</a>,
}));

import { JoinClassWaiting } from '../JoinClassWaiting';

const K = 'education.student.join.flow';

describe('<JoinClassWaiting>', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockActiveGame.mockReturnValue(null);
  });

  it('GIVEN no game is open THEN the student is told to wait here, with the next assignment below', () => {
    render(<JoinClassWaiting classroomId="c1" />);
    expect(screen.getByTestId('join-class-waiting-card')).toHaveTextContent(`${K}.waitHeadline`);
    expect(screen.getByTestId('join-class-waiting-card')).toHaveAttribute('role', 'status');
    expect(screen.getByText(`${K}.waitMeanwhile`)).toBeInTheDocument();
    expect(screen.getByTestId('next-assignment')).toHaveTextContent('c1');
    expect(screen.queryByTestId('join-class-waiting-ended')).toBeNull();
    expect(mockReplace).not.toHaveBeenCalled();
    expect(mockCapture).toHaveBeenCalledWith('edu_class_wait_shown', { classroom_id: 'c1', ended_session: false });
  });

  it('GIVEN the code belonged to a game that just ended THEN that is said above the waiting card', () => {
    render(<JoinClassWaiting classroomId="c1" endedSession />);
    expect(screen.getByTestId('join-class-waiting-ended')).toHaveTextContent(`${K}.waitEnded`);
  });

  it('GIVEN the teacher opens the class game THEN the student is moved into it once, and the wait is recorded', async () => {
    const { rerender } = render(<JoinClassWaiting classroomId="c1" />);
    mockActiveGame.mockReturnValue({ gameCode: 'TU244V', teacherName: 'Ms Levi', lessonNames: [], roomOpen: true });
    rerender(<JoinClassWaiting classroomId="c1" />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/he/education/live?room=TU244V'));
    expect(screen.getByTestId('join-class-waiting-starting')).toHaveTextContent(`${K}.successGame`);
    expect(mockCapture).toHaveBeenCalledWith(
      'edu_class_wait_game_found',
      expect.objectContaining({ classroom_id: 'c1', game_code: 'TU244V', waited_ms: expect.any(Number) })
    );
    rerender(<JoinClassWaiting classroomId="c1" />);
    expect(mockReplace).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['a rehearsal', { rehearsal: true }],
    ['a room that is not open yet', { roomOpen: false }],
    ['a locked lobby', { settings: { lobbyLocked: true } }],
  ])('GIVEN %s THEN the student keeps waiting', (_label, extra) => {
    mockActiveGame.mockReturnValue({ gameCode: 'TU244V', teacherName: 'Ms Levi', lessonNames: [], ...extra });
    render(<JoinClassWaiting classroomId="c1" />);
    expect(screen.getByTestId('join-class-waiting-card')).toBeInTheDocument();
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
