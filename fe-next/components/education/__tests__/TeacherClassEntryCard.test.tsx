import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'he' }),
}));
const track = vi.fn();
vi.mock('@/utils/growthTracking', () => ({ trackLandingCtaClick: (...a: unknown[]) => track(...a) }));
const rooms = vi.hoisted(() => ({ value: { classrooms: [] as unknown[], isLoading: false } }));
vi.mock('@/hooks/useClassroom', () => ({ useClassrooms: () => rooms.value }));

import { TeacherClassEntryCard } from '../TeacherClassEntryCard';

const CLASS = { id: 'c1', name: '5B English', join_code: 'QX7K2P', member_count: 24 };

describe('TeacherClassEntryCard (top of home)', () => {
  beforeEach(() => { rooms.value = { classrooms: [], isLoading: false }; track.mockClear(); });

  it('Given a teacher, Then the bar is one tap target to the classroom, tracked as the teacher entry', () => {
    render(<TeacherClassEntryCard trial={null} />);
    const link = screen.getByTestId('home-teacher-class-entry');
    expect(link).toHaveAttribute('href', '/he/teacher');
    expect(link).toHaveTextContent('education.nav.myClassroom');
    link.click();
    expect(track).toHaveBeenCalledWith('education_strip', { role: 'teacher', target: 'teacher', placement: 'top' });
  });

  it('Given a class, Then it shows the class name, the join code to copy and an Open classroom button (the bar opens /teacher)', () => {
    rooms.value = { classrooms: [CLASS], isLoading: false };
    render(<TeacherClassEntryCard trial={null} />);
    expect(screen.getByTestId('home-teacher-class-name')).toHaveTextContent('5B English');
    expect(screen.getByRole('button', { name: 'homeFresh.sections.classrooms.copyCode' })).toHaveTextContent('QX7K2P');
    expect(screen.getByTestId('home-teacher-class-open')).toHaveTextContent('homeFresh.sections.classrooms.openClassroom');
    expect(screen.queryByTestId('home-teacher-class-start')).toBeNull();
    expect(screen.getByTestId('home-teacher-class-entry')).toHaveAttribute('href', '/he/teacher');
  });

  it('Given the top classroom card, Then it carries moving stripes and a shine, both motion-safe only', () => {
    rooms.value = { classrooms: [CLASS], isLoading: false };
    render(<TeacherClassEntryCard trial={null} />);
    const fx = screen.getByTestId('home-teacher-class-fx');
    expect(fx).toHaveAttribute('aria-hidden', 'true');
    expect(fx.className).toMatch(/pointer-events-none/);
    expect(fx.querySelector('[data-testid="home-teacher-class-shine"]')).not.toBeNull();
  });

  it('Given no class yet, Then it stays a single compact row with no extra button row', () => {
    render(<TeacherClassEntryCard trial={null} />);
    expect(screen.queryByTestId('home-teacher-class-open')).toBeNull();
    expect(screen.queryByTestId('home-teacher-class-entry-cta')).toBeNull();
  });

  it('Given a running trial, Then the countdown is visible at phone width', () => {
    const trial = { isExpired: false, isUrgent: false, daysLeft: 9, hoursLeft: 216, msLeft: 9 * 864e5, expiresAt: new Date(Date.now() + 9 * 864e5).toISOString() };
    render(<TeacherClassEntryCard trial={trial as never} />);
    expect(screen.getByTestId('home-education-trial').className).not.toMatch(/(^|\s)hidden(\s|$)/);
  });
  it('Given the bar shows, Then it takes over the room the poster held for it and is remembered for the next visit', () => {
    document.documentElement.classList.add('home-teacher-bar');
    localStorage.removeItem('lc_home_teacher_bar');
    render(<TeacherClassEntryCard trial={null} />);
    expect(document.documentElement.classList.contains('home-teacher-bar')).toBe(false);
    expect(localStorage.getItem('lc_home_teacher_bar')).toBe('1');
  });

  it('Given a preview class (dev page), Then nothing is remembered', () => {
    localStorage.removeItem('lc_home_teacher_bar');
    render(<TeacherClassEntryCard trial={null} previewClass={{ id: 'p', name: 'P', join_code: 'AAAAAA' }} />);
    expect(localStorage.getItem('lc_home_teacher_bar')).toBeNull();
  });
});
