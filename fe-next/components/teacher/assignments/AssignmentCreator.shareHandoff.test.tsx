import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import AssignmentCreator from './AssignmentCreator';
import { assignAssignmentTemplate } from '@/lib/education/assignmentTemplates';

const mocks = vi.hoisted(() => ({
  createAssignment: vi.fn(),
  markInviteCopied: vi.fn(),
  trackJoinCodeShown: vi.fn(),
  trackJoinCodeCopied: vi.fn(),
  trackJoinCodeShared: vi.fn(),
  trackTemplateAssigned: vi.fn(),
  trackFirstAssignment: vi.fn(),
  classrooms: [] as Array<{ id: string; name: string; language: string; member_count?: number; join_code?: string }>,
  lessons: [] as Array<{ id: string; name: string; language: string; words: Array<{ word: string }> }>,
}));

vi.mock('@/lib/education/assignmentTemplates', async () => {
  const actual = await vi.importActual<typeof import('@/lib/education/assignmentTemplates')>(
    '@/lib/education/assignmentTemplates',
  );
  return {
    ...actual,
    assignAssignmentTemplate: vi.fn(),
  };
});

vi.mock('@/hooks/useAssignments', () => ({
  useAssignments: () => ({ createAssignment: mocks.createAssignment, assignments: [] }),
}));
vi.mock('@/hooks/useVocabularyLesson', () => ({
  useLessons: () => ({ lessons: mocks.lessons, isLoading: false, createLesson: vi.fn() }),
}));
vi.mock('@/hooks/useClassroom', () => ({
  useClassrooms: () => ({ classrooms: mocks.classrooms }),
}));
vi.mock('@/hooks/useTeacherActivationProgress', () => ({
  useTeacherActivationProgress: () => ({
    progress: { inviteCopied: false, liveStarted: false, roomOpened: false, dismissed: false },
    ready: true,
    markInviteCopied: mocks.markInviteCopied,
    dismiss: vi.fn(),
  }),
}));
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'teacher-1' }, isLoading: false }),
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (key: string) => key, language: 'en' }),
}));
vi.mock('@/hooks/useTeacherPro', () => ({
  useTeacherPro: () => ({ hasPro: false, status: null, loading: false }),
}));
vi.mock('@/lib/education/telemetry', () => ({
  trackEduTemplateAssigned: mocks.trackTemplateAssigned,
  trackEduFirstAssignmentCreated: mocks.trackFirstAssignment,
  trackEduJoinCodeShown: mocks.trackJoinCodeShown,
  trackEduJoinCodeCopied: mocks.trackJoinCodeCopied,
  trackEduJoinCodeShared: mocks.trackJoinCodeShared,
}));
vi.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: vi.fn(), error: vi.fn() },
}));
vi.mock('@/components/ui/button', () => ({
  Button: ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button {...props}>{children}</button>
  ),
}));

const mockAssignTemplate = assignAssignmentTemplate as unknown as ReturnType<typeof vi.fn>;

describe('AssignmentCreator — post-publish student invite handoff', () => {
  const onComplete = vi.fn();
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.lessons = [];
    mocks.classrooms = [
      { id: 'classroom-1', name: 'Period 1', language: 'en', member_count: 0, join_code: 'K7Q2AB' },
    ];
    mockAssignTemplate.mockResolvedValue({ success: true, assigned: true, lesson: { id: 'l1' } });
    mocks.createAssignment.mockResolvedValue({ success: true });
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
  });

  it('keeps the dialog open on the invite handoff when an empty class gets its first assignment, and closes on Done', async () => {
    render(
      <AssignmentCreator
        classroomId="classroom-1"
        onComplete={onComplete}
        isOpen
        onClose={onClose}
      />,
    );

    fireEvent.click(screen.getByTestId('assignment-template-assign-en-k2-english-animals'));

    await waitFor(() => {
      expect(screen.getByTestId('assignment-share-handoff')).toBeInTheDocument();
    });

    expect(onClose).not.toHaveBeenCalled();
    expect(onComplete).not.toHaveBeenCalled();
    expect(screen.getByTestId('setup-join-code')).toHaveTextContent('K7Q2AB');
    // The join-code-shown event fires from the handoff's passive effect, which can flush a
    // tick after the handoff paints on a loaded CI runner; wait for it like the copy below.
    await waitFor(() => {
      expect(mocks.trackJoinCodeShown).toHaveBeenCalledWith({ classroomId: 'classroom-1' });
    });

    fireEvent.click(screen.getByTestId('setup-copy-link'));
    await waitFor(() => {
      expect(mocks.markInviteCopied).toHaveBeenCalledTimes(1);
    });
    expect(mocks.trackJoinCodeCopied).toHaveBeenCalledWith({ classroomId: 'classroom-1' });

    fireEvent.click(screen.getByTestId('assignment-share-done'));
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes immediately without the invite handoff when the classroom already has students', async () => {
    mocks.classrooms = [
      { id: 'classroom-1', name: 'Period 1', language: 'en', member_count: 4, join_code: 'K7Q2AB' },
    ];

    render(
      <AssignmentCreator
        classroomId="classroom-1"
        onComplete={onComplete}
        isOpen
        onClose={onClose}
      />,
    );

    fireEvent.click(screen.getByTestId('assignment-template-assign-en-k2-english-animals'));

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('assignment-share-handoff')).toBeNull();
  });
});
