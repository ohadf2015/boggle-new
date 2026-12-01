import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

const { mockPush, auth } = vi.hoisted(() => ({ mockPush: vi.fn(), auth: { profile: null as null | { user_role: string }, loading: false, user: { id: 'u1' } as null | { id: string } } }));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }), usePathname: () => '/en/student/review' }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en' }) }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ ...auth }) }));
const { prepareRehearsal } = vi.hoisted(() => ({ prepareRehearsal: vi.fn(async () => '/en/education/classroom-game?flow=quick') }));
vi.mock('@/components/teacher/home/RehearseWithBotsButton', () => ({ prepareRehearsal }));

import { TeacherStudentModeLayer } from '../TeacherStudentModeLayer';
import { readTeacherStudentMode, startTeacherStudentMode } from '@/lib/education/teacherStudentMode';

const page = <p data-testid="page">page</p>;

beforeEach(() => {
  vi.clearAllMocks();
  sessionStorage.clear();
  auth.profile = { user_role: 'teacher' };
  auth.loading = false;
  auth.user = { id: 'u1' };
});

describe('TeacherStudentModeLayer', () => {
  it('Given a teacher in student mode, Then every student page sits under a bar that says so, inside a frame that keeps fixed headers below it', () => {
    startTeacherStudentMode('c1');
    render(<TeacherStudentModeLayer>{page}</TeacherStudentModeLayer>);
    expect(screen.getByTestId('teacher-student-mode-bar')).toHaveTextContent('teacher.studentView.banner');
    expect(screen.getByTestId('teacher-student-mode-bar')).toHaveTextContent('teacher.studentView.bannerShort');
    expect(screen.getByTestId('page').parentElement).toHaveAttribute('data-teacher-student-mode', 'on');
  });

  it('Given the teacher taps Exit, Then student mode ends and they are back on the class page', () => {
    startTeacherStudentMode('c1');
    render(<TeacherStudentModeLayer>{page}</TeacherStudentModeLayer>);
    fireEvent.click(screen.getByTestId('teacher-student-mode-exit'));
    expect(readTeacherStudentMode()).toBeNull();
    expect(mockPush).toHaveBeenCalledWith('/en/teacher/classroom/c1');
  });

  it('Given a teacher in student mode taps Live game, Then a bot round for that class starts with the teacher in a seat', async () => {
    startTeacherStudentMode('c1');
    render(<TeacherStudentModeLayer>{page}</TeacherStudentModeLayer>);
    fireEvent.click(screen.getByTestId('teacher-student-mode-live'));
    await vi.waitFor(() => expect(mockPush).toHaveBeenCalledWith('/en/education/classroom-game?flow=quick'));
    expect(prepareRehearsal).toHaveBeenCalledWith(expect.objectContaining({ userId: 'u1', classroomId: 'c1', source: 'class', withSeat: true }));
  });

  it('Given a student, or a teacher without student mode, Then the page renders untouched', () => {
    render(<TeacherStudentModeLayer>{page}</TeacherStudentModeLayer>);
    expect(screen.queryByTestId('teacher-student-mode-bar')).toBeNull();
    startTeacherStudentMode('c1');
    auth.profile = { user_role: 'student' };
    render(<TeacherStudentModeLayer>{page}</TeacherStudentModeLayer>);
    expect(screen.queryByTestId('teacher-student-mode-bar')).toBeNull();
    for (const el of screen.getAllByTestId('page')) expect(el.parentElement).not.toHaveAttribute('data-teacher-student-mode', 'on');
  });

  it('Given a reload while the profile is still loading, Then the bar and frame are already there so the page below does not shift when the profile lands', () => {
    startTeacherStudentMode('c1');
    auth.profile = null;
    auth.loading = true;
    render(<TeacherStudentModeLayer>{page}</TeacherStudentModeLayer>);
    expect(screen.getByTestId('teacher-student-mode-bar')).toBeInTheDocument();
    expect(screen.getByTestId('page').parentElement).toHaveAttribute('data-teacher-student-mode', 'on');
  });

  it('Given a signed-in user whose profile has not arrived, Then the bar is held too', () => {
    startTeacherStudentMode('c1');
    auth.profile = null;
    render(<TeacherStudentModeLayer>{page}</TeacherStudentModeLayer>);
    expect(screen.getByTestId('teacher-student-mode-bar')).toBeInTheDocument();
  });

  it('Given nobody is signed in and nothing is loading, Then a stale flag draws no bar', () => {
    startTeacherStudentMode('c1');
    auth.profile = null;
    auth.user = null;
    render(<TeacherStudentModeLayer>{page}</TeacherStudentModeLayer>);
    expect(screen.queryByTestId('teacher-student-mode-bar')).toBeNull();
  });
});
