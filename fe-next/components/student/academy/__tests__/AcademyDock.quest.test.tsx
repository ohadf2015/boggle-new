import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string, fallback?: unknown, params?: Record<string, unknown>) => {
      const p = typeof fallback === 'object' ? (fallback as Record<string, unknown>) : params;
      return p ? `${key}:${JSON.stringify(p)}` : key;
    },
    language: 'en',
  }),
}));
vi.mock('next/link', () => ({
  __esModule: true,
  default: ({ children, href, ...rest }: { children: React.ReactNode; href: string }) => <a href={href} {...rest}>{children}</a>,
}));
const auth = vi.hoisted(() => ({ isAdmin: true }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => auth }));
const capture = vi.fn();
vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: { capture: (...a: unknown[]) => capture(...a) } }));

import { AcademyDock } from '../AcademyDock';

describe('<AcademyDock> daily quest', () => {
  it('opens the quest on its lesson and badges that lesson’s due words', () => {
    render(<AcademyDock locale="en" quest={{ lessonId: 'L1', due: 4 }} />);
    const item = screen.getByTestId('academy-dock-quest');
    expect(item).toHaveAttribute('href', '/en/student/quest?lesson=L1');
    expect(item).toHaveTextContent('student.today.questShort');
    expect(screen.getByTestId('academy-dock-quest-due')).toHaveTextContent('4');
    fireEvent.click(item);
    expect(capture).toHaveBeenCalledWith('student_quest_cta_clicked', { due: 4 });
  });

  it('shows no number while the count is unknown or zero (never a false 0)', () => {
    const { rerender } = render(<AcademyDock locale="en" quest={{ lessonId: null, due: null }} />);
    expect(screen.getByTestId('academy-dock-quest')).toBeInTheDocument();
    expect(screen.queryByTestId('academy-dock-quest-due')).toBeNull();
    rerender(<AcademyDock locale="en" quest={{ lessonId: null, due: 0 }} />);
    expect(screen.queryByTestId('academy-dock-quest-due')).toBeNull();
  });

  it('other student pages get a plain quest link', () => {
    render(<AcademyDock locale="he" />);
    expect(screen.getByTestId('academy-dock-quest')).toHaveAttribute('href', '/he/student/quest');
  });

  it('is an admin-only beta: a non-admin student never sees the quest item', () => {
    auth.isAdmin = false;
    render(<AcademyDock locale="en" reviewCount={3} quest={{ lessonId: 'L1', due: 4 }} />);
    expect(screen.queryByTestId('academy-dock-quest')).toBeNull();
    expect(screen.getByTestId('academy-dock-lessons')).toHaveTextContent('3');
    auth.isAdmin = true;
  });

  it('has no quest item for a student with no lesson words', () => {
    render(<AcademyDock locale="en" quest={null} />);
    expect(screen.queryByTestId('academy-dock-quest')).toBeNull();
  });
});
