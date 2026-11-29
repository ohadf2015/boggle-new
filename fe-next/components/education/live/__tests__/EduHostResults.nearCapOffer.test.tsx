import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import type { ClassroomSummary } from '@/shared/types/classroom';
import { POST_GAME_OFFER_DISMISS_KEY } from '@/lib/education/pro/postGameOfferCopy';
import { resetFreeTierUsageCache } from '@/lib/education/pro/freeTierUsageCache';

const pro = vi.hoisted(() => ({
  hasPro: false,
  loading: false,
  known: true,
  trialUsed: false,
  status: 'active' as const,
  accessTrialExpires: null as string | null,
  accessTrialEnded: false,
}));
const getClassrooms = vi.hoisted(() => vi.fn());
const getClassroomAssignments = vi.hoisted(() => vi.fn());

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ language: 'en', t: (key: string) => key }) }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'u1' }, loading: false, isTeacher: true }) }));
vi.mock('next/image', () => ({ default: () => <span /> }));
vi.mock('@/components/Avatar', () => ({ default: () => <span /> }));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>{children}</a>
  ),
}));
vi.mock('@/utils/confettiUtils', () => ({ fireRankConfetti: vi.fn(), fireVictoryConfetti: vi.fn(), cleanupConfetti: vi.fn() }));
vi.mock('@/lib/education/roundEndSound', () => ({ playRoundEndCue: vi.fn(() => null), ROUND_WIN_SOUND: '', CLASS_SWEEP_SOUND: '' }));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => pro }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));
vi.mock('@/lib/education/reportProCtaClick', () => ({
  reportProOfferImpression: vi.fn(),
  reportProOfferClick: vi.fn(),
  reportProCtaClick: vi.fn(),
}));
vi.mock('@/lib/supabase/education', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getClassrooms: (...a: unknown[]) => getClassrooms(...a),
  getClassroomAssignments: (...a: unknown[]) => getClassroomAssignments(...a),
}));

import EduHostResults from '@/components/education/live/EduHostResults';

const t = (key: string) => key;
const players = [
  { username: 'Noa', score: 30, wordsFoundCount: 6 },
  { username: 'Ido', score: 10, wordsFoundCount: 2 },
];
const summary = {
  classroomId: 'c1',
  teacherName: 'Ms K',
  lessonNames: ['Weather'],
  lessonIds: [],
  totalWords: 4,
  coverage: [
    { word: 'rain', foundBy: ['Noa'] },
    { word: 'fog', foundBy: [] },
  ],
  missedWords: ['fog'],
  classFoundCount: 1,
  masteryByPlayer: { Noa: { found: 1, total: 4 }, Ido: { found: 0, total: 4 } },
  podium: [],
} as unknown as ClassroomSummary;

describe('EduHostResults near-cap Teacher Pro offer', () => {
  beforeEach(() => {
    resetFreeTierUsageCache();
    sessionStorage.clear();
    Object.assign(pro, {
      hasPro: false,
      loading: false,
      known: true,
      trialUsed: false,
      status: 'active',
      accessTrialExpires: null,
      accessTrialEnded: false,
    });
    getClassrooms.mockReset();
    getClassroomAssignments.mockReset();
  });
  afterEach(() => resetFreeTierUsageCache());

  it('brings the offer back on the report after a dismiss when this class is near a free-plan cap', async () => {
    sessionStorage.setItem(POST_GAME_OFFER_DISMISS_KEY, '1');
    getClassrooms.mockResolvedValue({
      data: [
        { id: 'c1', member_count: 40 },
        { id: 'c2', member_count: 6 },
      ],
      error: null,
    });
    getClassroomAssignments.mockResolvedValue({ data: [{ id: 'a1' }, { id: 'a2' }], error: null });

    render(<EduHostResults summary={summary} players={players} t={t} onRematch={vi.fn()} />);
    expect(screen.queryByTestId('post-game-pro-offer')).not.toBeInTheDocument();
    expect(await screen.findByTestId('post-game-pro-offer')).toBeInTheDocument();
    expect(screen.queryByTestId('post-game-pro-offer-dismiss')).not.toBeInTheDocument();
    expect(getClassrooms).toHaveBeenCalledTimes(1);
    expect(getClassroomAssignments).toHaveBeenCalledWith('c1');
  });

  it('stays hidden after a dismiss when the teacher is not near a cap', async () => {
    sessionStorage.setItem(POST_GAME_OFFER_DISMISS_KEY, '1');
    getClassrooms.mockResolvedValue({ data: [{ id: 'c1', member_count: 8 }], error: null });
    getClassroomAssignments.mockResolvedValue({ data: [], error: null });

    const view = render(<EduHostResults summary={summary} players={players} t={t} onRematch={vi.fn()} />);
    await vi.waitFor(() => expect(getClassrooms).toHaveBeenCalled());
    expect(screen.queryByTestId('post-game-pro-offer')).not.toBeInTheDocument();
    view.unmount();
  });
});
