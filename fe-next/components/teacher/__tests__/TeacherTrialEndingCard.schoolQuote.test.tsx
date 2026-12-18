import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { TeacherTrialEndingCard } from '@/components/teacher/TeacherTrialEndingCard';
import { teacherTrialStatus } from '@/lib/education/trial';

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
const pro = vi.hoisted(() => ({
  hasPro: false,
  loading: false,
  known: true,
  trialUsed: true,
  accessTrialExpires: null as string | null,
  accessTrialEnded: false,
  accessTrialWaiting: false,
}));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => pro }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 't1' } }) }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en', t: (k: string) => k }),
}));
const growth = vi.hoisted(() => ({ trackGrowthEvent: vi.fn() }));
vi.mock('@/utils/growthTracking', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  trackGrowthEvent: (...a: unknown[]) => growth.trackGrowthEvent(...a),
}));

beforeEach(() => {
  Object.assign(pro, {
    hasPro: false,
    loading: false,
    known: true,
    trialUsed: true,
    accessTrialExpires: null,
    accessTrialEnded: false,
    accessTrialWaiting: false,
  });
  growth.trackGrowthEvent.mockClear();
  globalThis.fetch = vi.fn(async () => new Response(null, { status: 204 })) as unknown as typeof fetch;
});

describe('TeacherTrialEndingCard: school quote once the free access trial has ended', () => {
  it('ended trial offers two ways: the existing $9/mo checkout and Get a school quote', () => {
    pro.accessTrialEnded = true;
    pro.accessTrialExpires = new Date(Date.now() - 60_000).toISOString();
    render(<TeacherTrialEndingCard trial={teacherTrialStatus(pro.accessTrialExpires, Date.now())} />);
    expect(screen.getByTestId('teacher-trial-ending-cta')).toHaveAttribute('href', '/en/teacher/upgrade?source=trial_ending_card');
    expect(screen.getByTestId('teacher-trial-ending-keep-classes')).toHaveTextContent('Two ways to keep your classes and lists');
    const link = screen.getByTestId('trial_ended_school_quote-school-quote-link');
    expect(link).toHaveTextContent('Get a school quote');
    expect(link).toHaveAttribute('href', '/en/education/for-schools?source=trial_ended_school_quote');
    expect(screen.getByTestId('trial_ended_school_quote-school-quote')).toHaveTextContent('$49');
  });

  it('tracks the school quote click as landing_cta_clicked {cta: district_upsell}', () => {
    pro.accessTrialEnded = true;
    pro.accessTrialExpires = new Date(Date.now() - 60_000).toISOString();
    render(<TeacherTrialEndingCard trial={teacherTrialStatus(pro.accessTrialExpires, Date.now())} />);
    fireEvent.click(screen.getByTestId('trial_ended_school_quote-school-quote-link'));
    expect(growth.trackGrowthEvent).toHaveBeenCalledWith('landing_cta_clicked', {
      cta: 'district_upsell',
      source: 'trial_ended_school_quote',
      locale: 'en',
    });
  });

  it('a live trial (not ended yet) does not show the school quote', () => {
    const ends = new Date(Date.now() + 5 * 86_400_000).toISOString();
    pro.accessTrialExpires = ends;
    render(<TeacherTrialEndingCard trial={teacherTrialStatus(ends, Date.now())} />);
    expect(screen.queryByTestId('teacher-trial-ending-keep-classes')).toBeNull();
  });

  it('a teacher who never ran a class game (waiting) sees no school quote even if the window passed', () => {
    pro.accessTrialEnded = true;
    pro.accessTrialWaiting = true;
    render(<TeacherTrialEndingCard trial={teacherTrialStatus(new Date(Date.now() - 5 * 86_400_000).toISOString(), Date.now())} />);
    expect(screen.queryByTestId('teacher-trial-ending-keep-classes')).toBeNull();
  });
});
