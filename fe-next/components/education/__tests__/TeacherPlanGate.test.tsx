import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ pro: {} as Record<string, unknown>, replace: vi.fn() }));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => h.pro }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: h.replace }) }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'he' }) }));
vi.mock('next/dynamic', () => ({
  default: (load: () => Promise<unknown>) => {
    const opening = String(load).includes('Opening');
    return () => <div data-testid={opening ? 'opening' : 'teaser'} />;
  },
}));

import { PLAN_WAIT_MS, TeacherPlanGate } from '../TeacherPlanGate';

const gate = (mode: 'teaser' | 'home' = 'teaser') => (
  <TeacherPlanGate userId="t1" mode={mode} fallback={<p>WAIT</p>}><p>INSIDE</p></TeacherPlanGate>
);
const read = (planAccess: string | null) => ({ planAccess, loading: false, known: true });
const LOADING = { planAccess: null, loading: true, known: false };

describe('<TeacherPlanGate>', () => {
  beforeEach(() => {
    h.replace.mockClear();
    window.localStorage.clear();
    window.history.pushState({}, '', '/he/teacher');
  });
  afterEach(() => vi.useRealTimers());

  it('shows the teaser on Teacher Home to a teacher with no plan', () => {
    h.pro = read('needs_card');
    render(gate());
    expect(screen.getByTestId('teaser')).toBeInTheDocument();
    expect(screen.queryByText('INSIDE')).toBeNull();
  });

  it('sends that teacher home from every other teacher screen', () => {
    h.pro = read('needs_card');
    render(gate('home'));
    expect(h.replace).toHaveBeenCalledWith('/he/teacher');
    expect(screen.queryByText('INSIDE')).toBeNull();
  });

  it('lets a plan, a kept free plan and an unknown answer in', () => {
    for (const plan of ['pro', 'kept_free', null]) {
      h.pro = read(plan);
      const { unmount } = render(gate());
      expect(screen.getByText('INSIDE')).toBeInTheDocument();
      unmount();
    }
  });

  it('waits for the first answer, but not longer than a few seconds', () => {
    vi.useFakeTimers();
    h.pro = LOADING;
    render(gate());
    expect(screen.getByText('WAIT')).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(PLAN_WAIT_MS); });
    expect(screen.getByText('INSIDE')).toBeInTheDocument();
  });

  it('does not make a known teacher wait on the next visit', () => {
    h.pro = read('kept_free');
    render(gate()).unmount();
    h.pro = LOADING;
    render(gate());
    expect(screen.getByText('INSIDE')).toBeInTheDocument();
  });

  it('opens when the trial starts, and stays open if it ends during a lesson', () => {
    h.pro = read('needs_card');
    const { rerender } = render(gate());
    h.pro = read('pro');
    rerender(gate());
    expect(screen.getByText('INSIDE')).toBeInTheDocument();
    h.pro = read('needs_card');
    rerender(gate());
    expect(screen.getByText('INSIDE')).toBeInTheDocument();
  });

  it('shows the opening scene, not the offer again, to a teacher just back from checkout', () => {
    vi.useFakeTimers();
    window.history.pushState({}, '', '/he/teacher?checkout=success');
    h.pro = read('needs_card');
    render(gate());
    expect(screen.getByTestId('opening')).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(60_000); });
    expect(screen.getByTestId('teaser')).toBeInTheDocument();
  });
});
