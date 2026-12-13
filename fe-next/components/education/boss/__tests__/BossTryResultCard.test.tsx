import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import type { ClassroomBossView } from '@/shared/types/classroomBoss';

const { mockTrack, state } = vi.hoisted(() => ({
  mockTrack: vi.fn(),
  state: {
    phone: true,
    pro: { hasPro: false, loading: false, known: true, trialUsed: false, accessTrialExpires: null as string | null, accessTrialEnded: false },
  },
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k}:${JSON.stringify(p)}` : k), language: 'en' }),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'teacher-1' } }) }));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => state.pro }));
vi.mock('@/components/education/results/useIsPhoneRecap', () => ({ useIsPhoneRecap: () => state.phone }));
vi.mock('@/lib/education/reportProCtaClick', () => ({
  reportProCtaClick: vi.fn(),
  reportProOfferClick: vi.fn(),
  reportProOfferImpression: vi.fn(),
}));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: mockTrack }));

import { useClassroomBossStore } from '@/stores/classroomBossStore';
import { BossTryResultCard } from '../BossTryResultCard';

const view = (over: Partial<ClassroomBossView>) => ({ bossId: 'msGrammar', status: 'defeated', ...over }) as ClassroomBossView;

describe('<BossTryResultCard> — after a free boss try', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.phone = true;
    state.pro = { hasPro: false, loading: false, known: true, trialUsed: false, accessTrialExpires: null, accessTrialEnded: false };
    sessionStorage.setItem('lessonGameData', JSON.stringify({ classroomName: '7B', classroomBossId: 'msGrammar', classroomBossTry: true }));
    useClassroomBossStore.setState({ view: view({}) });
  });

  it('Given a free teacher whose class beat a locked boss, Then her own screen shows the win and nine more bosses with Pro', () => {
    render(<BossTryResultCard />);
    expect(screen.getByTestId('boss-try-result')).toHaveTextContent('classroomBoss.tryResult.title');
    expect(screen.getByTestId('boss-try-result')).toHaveTextContent('"className":"7B"');
    const link = screen.getByTestId('teacher-pro-offer-compact');
    expect(link).toHaveAttribute('href', '/en/teacher/upgrade?source=boss_try_result');
    expect(link).toHaveTextContent('"count":9');
    expect(mockTrack).toHaveBeenCalledWith('boss_try_result_shown', expect.objectContaining({ boss: 'msGrammar' }));
  });

  it('Given the boss escaped, Then nothing shows', () => {
    useClassroomBossStore.setState({ view: view({ status: 'escaped' }) });
    const { container } = render(<BossTryResultCard />);
    expect(container).toBeEmptyDOMElement();
    expect(mockTrack).not.toHaveBeenCalled();
  });

  it('Given the round fought the free boss, Then nothing shows', () => {
    useClassroomBossStore.setState({ view: view({ bossId: 'lexiconDragon' }) });
    const { container } = render(<BossTryResultCard />);
    expect(container).toBeEmptyDOMElement();
  });

  it('Given the projector (wall) screen, Then nothing shows', () => {
    state.phone = false;
    const { container } = render(<BossTryResultCard />);
    expect(container).toBeEmptyDOMElement();
  });

  it('Given a Pro teacher, a teacher in a live access trial, or an unresolved plan, Then nothing shows', () => {
    state.pro = { ...state.pro, hasPro: true };
    expect(render(<BossTryResultCard />).container).toBeEmptyDOMElement();
    state.pro = { ...state.pro, hasPro: false, accessTrialExpires: new Date(Date.now() + 86_400_000).toISOString() };
    expect(render(<BossTryResultCard />).container).toBeEmptyDOMElement();
    state.pro = { ...state.pro, accessTrialExpires: null, loading: true } as typeof state.pro;
    expect(render(<BossTryResultCard />).container).toBeEmptyDOMElement();
  });

  it('Given the plan read failed, Then no upsell shows, since she may already pay', () => {
    state.pro = { ...state.pro, known: false };
    expect(render(<BossTryResultCard />).container).toBeEmptyDOMElement();
  });
});
