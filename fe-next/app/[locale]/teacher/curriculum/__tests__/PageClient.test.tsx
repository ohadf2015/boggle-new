import { vi, type Mock, } from 'vitest';
/**
 * Teacher Curriculum PageClient Tests
 *
 * Tests for the curriculum page that shows curriculum-aligned word lists.
 */

import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import CurriculumPageClient from '../PageClient';

// The page now mounts the shared education header — a compact bar with a way
// back, which these screens used to lack entirely. It pulls MusicContext in,
// which this suite has no provider for and no interest in.
// The role gate and the plan inside it are settled here; TeacherPlanGate.test.tsx covers the plan.
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => ({ planAccess: 'pro', hasPro: true, loading: false, known: true }) }));

vi.mock('@/components/education/EducationHeader', () => ({
  EducationHeader: () => <div data-testid="education-header" />,
}));
vi.mock('@/components/teacher/lesson-creation/library/TeacherLibrary', () => ({
  TeacherLibrary: ({
    teacherId,
    classroomId,
    onImportSuccess,
  }: {
    teacherId?: string;
    classroomId?: string;
    onImportSuccess?: (lesson: unknown) => void;
  }) => (
    <div
      data-testid="curriculum-word-list-browser"
      data-teacher-id={teacherId}
      data-classroom-id={classroomId}
    >
      Teacher Library Mock
      {onImportSuccess && (
        <button
          type="button"
          data-testid="trigger-import-success"
          onClick={() => onImportSuccess({ id: 'lesson-789' })}
        >
          Trigger Import
        </button>
      )}
    </div>
  ),
}));

// Mock useLanguage
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'teacher.curriculum.title': 'Curriculum Word Lists',
        'teacher.curriculum.description': 'Pre-built word lists aligned with Israeli educational standards',
      };
      return translations[key] || key;
    },
    language: 'en',
    dir: 'ltr',
  }),
}));

// Mock useAuth
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'teacher-123', email: 'teacher@example.com' },
    isAuthenticated: true,
    loading: false,
  }),
}));

// Mock useSearchParams
const mockSearchParams = new URLSearchParams();
const mockPush = vi.fn();
const mockReplace = vi.fn();
vi.mock('next/navigation', () => ({
  useSearchParams: () => mockSearchParams,
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
  }),
  usePathname: () => '/en/teacher/curriculum',
}));

vi.mock('@/lib/education/useTeacherAccess', () => ({
  useTeacherAccess: () => ({ hasAccess: true, status: 'approved', latestRequest: null, isLoading: false }),
}));

describe('CurriculumPageClient', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchParams.delete('classroomId');
  });

  describe('Page Rendering', () => {
    it('renders the curriculum word list browser', () => {
      render(<CurriculumPageClient />);

      expect(screen.getByTestId('curriculum-word-list-browser')).toBeInTheDocument();
    });

    it('passes teacher ID to the browser component', () => {
      render(<CurriculumPageClient />);

      expect(screen.getByTestId('curriculum-word-list-browser')).toHaveAttribute(
        'data-teacher-id',
        'teacher-123'
      );
    });
  });

  describe('Classroom Context', () => {
    it('passes classroomId from URL to browser component', () => {
      mockSearchParams.set('classroomId', 'classroom-456');

      render(<CurriculumPageClient />);

      expect(screen.getByTestId('curriculum-word-list-browser')).toHaveAttribute(
        'data-classroom-id',
        'classroom-456'
      );
    });

    it('handles missing classroomId gracefully', () => {
      render(<CurriculumPageClient />);

      // Should render without error
      expect(screen.getByTestId('curriculum-word-list-browser')).toBeInTheDocument();
    });
  });

  describe('Page Container', () => {
    it('fits the viewport instead of growing the page', () => {
      const { container } = render(<CurriculumPageClient />);

      // `min-h-screen` said "at least the viewport, then keep going" — the
      // word-list browser is long, so the whole document scrolled. The shell
      // pins the page and scrolls the list inside it.
      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper).toHaveClass('h-dvh');
      expect(wrapper).toHaveClass('overflow-hidden');
      expect(wrapper).toHaveClass('bg-edu-page');
    });
  });

  describe('Import Success Navigation', () => {
    it('stays on the library after a classroom import, never a nonexistent classroom lesson route', () => {
      mockSearchParams.set('classroomId', 'classroom-456');
      render(<CurriculumPageClient />);

      fireEvent.click(screen.getByTestId('trigger-import-success'));

      // `/teacher/classroom/{id}/lesson/{id}` does not exist — it 404s and the
      // 404 boundary used to bounce the teacher to the homepage. The copy now
      // lands in My lists on this same page, so the page must not route at all.
      expect(mockPush).not.toHaveBeenCalledWith(expect.stringContaining('/lesson/'));
      expect(mockPush).not.toHaveBeenCalled();
      expect(screen.getByTestId('curriculum-word-list-browser')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('renders a main content area', () => {
      render(<CurriculumPageClient />);

      expect(screen.getByRole('main')).toBeInTheDocument();
    });
  });
});
