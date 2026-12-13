import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import EduHostResults from '@/components/education/live/EduHostResults';
import type { ClassroomSummary } from '@/shared/types/classroom';
import { useClassroomBossStore } from '@/stores/classroomBossStore';

vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'u1' }, loading: false, isTeacher: true }) }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ language: 'en', t: (key: string) => key }) }));
vi.mock('next/image', () => ({ default: () => <span /> }));
vi.mock('@/components/Avatar', () => ({ default: () => <span /> }));
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));
vi.mock('@/utils/confettiUtils', () => ({ fireRankConfetti: vi.fn(), fireVictoryConfetti: vi.fn(), cleanupConfetti: vi.fn() }));
vi.mock('@/lib/education/roundEndSound', () => ({ playRoundEndCue: vi.fn(() => null), ROUND_WIN_SOUND: '', CLASS_SWEEP_SOUND: '' }));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => ({ hasPro: false, loading: false }) }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));
vi.mock('@/lib/education/reportProCtaClick', () => ({ reportProOfferImpression: vi.fn(), reportProOfferClick: vi.fn(), reportProCtaClick: vi.fn() }));
const share = vi.hoisted(() => ({ shareWithFallback: vi.fn() }));
vi.mock('@/utils/shareWithFallback', () => share);
const ph = vi.hoisted(() => ({ capture: vi.fn() }));
vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: ph }));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('react-hot-toast', () => ({ default: toast }));

const t = (key: string, params?: Record<string, string | number>) => (params ? `${key}:${JSON.stringify(params)}` : key);
const CLASS = '11111111-1111-4111-8111-111111111111';
const summary = {
  teacherName: 'Ms Cohen', lessonNames: ['4B Animals'], lessonIds: [], totalWords: 0, coverage: [], missedWords: [], classFoundCount: 0, masteryByPlayer: {}, podium: [], gameMode: 'classic', classroomId: CLASS,
} as unknown as ClassroomSummary;
const players = [
  { username: 'Noa', score: 30, wordsFoundCount: 6 },
  { username: 'Ido', score: 10, wordsFoundCount: 2 },
];

describe('EduHostResults certificates', () => {
  beforeEach(() => {
    useClassroomBossStore.getState().reset();
    window.sessionStorage.clear();
  });

  it('given a class game that ended, when the teacher opens More, then Print certificates opens this game in its own tab', () => {
    render(<EduHostResults summary={summary} players={players} t={t} gameCode="JU35M6" onRematch={vi.fn()} />);
    expect(screen.queryByTestId('certificates-link')).toBeNull();
    fireEvent.click(screen.getByTestId('edu-results-more-toggle'));
    const link = screen.getByTestId('certificates-link');
    expect(link).toHaveAttribute('href', `/en/teacher/certificates?class=${CLASS}&game=JU35M6`);
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('given a round with no class behind it, when More opens, then there is nothing to certify', () => {
    render(<EduHostResults summary={{ ...summary, classroomId: undefined }} players={players} t={t} gameCode="JU35M6" onRematch={vi.fn()} />);
    const toggle = screen.queryByTestId('edu-results-more-toggle');
    if (toggle) fireEvent.click(toggle);
    expect(screen.queryByTestId('certificates-link')).toBeNull();
  });
});
