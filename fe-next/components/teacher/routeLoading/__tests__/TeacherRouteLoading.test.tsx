import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

const pathname = vi.hoisted(() => ({ current: '/en/teacher' }));
const lang = vi.hoisted(() => ({ current: 'en' }));

vi.mock('next/navigation', async (orig) => ({
  ...(await orig<Record<string, unknown>>()),
  usePathname: () => pathname.current,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: lang.current, isRTL: lang.current === 'he' }),
}));
vi.mock('@/components/education/shell/TeacherAccountMenu', () => ({ TeacherAccountMenu: () => null }));
vi.mock('@/components/ui/PageLoader', () => ({ PageLoader: () => <div data-testid="page-loader" /> }));

import { TeacherRouteLoading } from '../TeacherRouteLoading';

afterEach(() => {
  cleanup();
  pathname.current = '/en/teacher';
  lang.current = 'en';
});

describe('TeacherRouteLoading', () => {
  it.each([
    ['/en/teacher', 'home-skeleton'],
    ['/en/teacher/classroom', 'classes-skeleton'],
    ['/en/teacher/curriculum', 'library-skeleton'],
    ['/en/teacher/reports', 'reports-skeleton'],
  ])('keeps the sidebar and shows the matching skeleton for %s', (path, testId) => {
    // Given a teacher tab being navigated to
    pathname.current = path;
    // When its route fallback renders
    render(<TeacherRouteLoading />);
    // Then the chrome stays and the skeleton is the one for that page, never the full-page mascot
    expect(screen.getByTestId('education-sidebar')).toBeTruthy();
    expect(screen.getByTestId(testId)).toBeTruthy();
    expect(screen.queryByTestId('page-loader')).toBeNull();
  });

  it('keeps the chrome with a generic skeleton on a screen with no skeleton of its own', () => {
    pathname.current = '/en/teacher/upgrade';
    render(<TeacherRouteLoading />);
    expect(screen.getByTestId('education-sidebar')).toBeTruthy();
    expect(screen.getByTestId('teacher-generic-skeleton')).toBeTruthy();
  });

  it('shows the class page layout (back link, desk, roster, last game and lists) on one class', () => {
    // Given a teacher opening a single class
    pathname.current = '/en/teacher/classroom/abc';
    // When its route fallback renders
    render(<TeacherRouteLoading />);
    // Then the placeholder has the page's blocks, not two generic panels
    expect(screen.getByTestId('class-page-skeleton')).toBeTruthy();
    for (const id of ['class-skeleton-back', 'class-skeleton-hero', 'class-skeleton-roster', 'class-skeleton-lists']) {
      expect(screen.getByTestId(id)).toBeTruthy();
    }
    expect(screen.queryByTestId('teacher-generic-skeleton')).toBeNull();
  });

  it('shapes the Home skeleton like the desk: greeting, hero card, results strip, roster and week challenge', () => {
    // Given the Home route fallback
    render(<TeacherRouteLoading />);
    // Then each block of the loaded page has a placeholder
    for (const id of ['home-skeleton-greeting', 'home-skeleton-hero', 'home-skeleton-results', 'home-skeleton-roster', 'home-skeleton-week']) {
      expect(screen.getByTestId(id)).toBeTruthy();
    }
    // And the hero is its own height, not a panel stretched to fill the screen
    expect(screen.getByTestId('home-skeleton-hero').className).not.toContain('flex-1');
  });

  it('shapes the Reports skeleton like the loading page: title, week panel, reteach panel and class picker', () => {
    pathname.current = '/en/teacher/reports';
    render(<TeacherRouteLoading />);
    for (const id of ['reports-skeleton-title', 'classroom-week-loading', 'reports-reteach-panel', 'reports-skeleton-picker']) {
      expect(screen.getByTestId(id)).toBeTruthy();
    }
  });

  it('sizes Reports placeholders like the page: week panel in its mb-6 slot, picker cards as tall as the real ones', () => {
    pathname.current = '/en/teacher/reports';
    render(<TeacherRouteLoading />);
    expect(screen.getByTestId('classroom-week-section').parentElement).toHaveClass('mb-6');
    const cards = screen.getByTestId('reports-skeleton-picker');
    expect(cards).toHaveClass('gap-4');
    expect(cards.firstElementChild).toHaveClass('h-32');
  });

  it('puts the Library title and its action on one row, with no Discover grid before the lists load', () => {
    pathname.current = '/en/teacher/curriculum';
    render(<TeacherRouteLoading />);
    const row = screen.getByTestId('my-lists-skeleton-toprow');
    expect(row.querySelectorAll('span').length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByTestId('library-discover-skeleton')).toBeNull();
  });

  it('mirrors the Hebrew layout direction of the page it stands in for', () => {
    pathname.current = '/he/teacher';
    lang.current = 'he';
    render(<TeacherRouteLoading />);
    expect(screen.getByTestId('education-shell').className).toContain('rtl');
  });

  it('falls back to the plain loader outside the teacher nav areas', () => {
    pathname.current = '/en/teacher/join-sheet';
    render(<TeacherRouteLoading />);
    expect(screen.getByTestId('page-loader')).toBeTruthy();
  });
});
