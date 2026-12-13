import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

const { mockTrack, pro } = vi.hoisted(() => ({
  mockTrack: vi.fn(),
  pro: { hasPro: false, loading: false, known: true, trialUsed: false, accessTrialExpires: null, accessTrialEnded: false },
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k}:${JSON.stringify(p)}` : k), language: 'en' }),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'teacher-1' } }) }));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => pro }));
vi.mock('@/lib/education/reportProCtaClick', () => ({
  reportProCtaClick: vi.fn(),
  reportProOfferClick: vi.fn(),
  reportProOfferImpression: vi.fn(),
}));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: mockTrack }));

import { BossPreviewSheet } from '../BossPreviewSheet';

const base = { bossId: 'msGrammar' as const, classroomName: '7B', onRetry: vi.fn(), onTry: vi.fn(), onClose: vi.fn() };

describe('<BossPreviewSheet> — a free teacher taps a locked boss', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    pro.known = true;
  });

  it('Given the try is unused, Then the boss art, name and line show, the try is primary and Pro links to the upgrade page', () => {
    render(<BossPreviewSheet {...base} tries={{ status: 'ready', usedAt: null }} />);
    expect(screen.getByTestId('boss-preview-art')).toBeInTheDocument();
    expect(screen.getByTestId('boss-preview-tagline')).toHaveTextContent('classroomBoss.preview.tagline.msGrammar');
    const tryBtn = screen.getByTestId('boss-preview-try');
    expect(tryBtn).toHaveTextContent('classroomBoss.preview.tryCta');
    expect(tryBtn).toHaveTextContent('"className":"7B"');
    fireEvent.click(tryBtn);
    expect(base.onTry).toHaveBeenCalledWith('msGrammar');
    const pro = screen.getByTestId('teacher-pro-offer-compact');
    expect(pro).toHaveAttribute('href', '/en/teacher/upgrade?source=boss_preview');
    expect(pro).toHaveAttribute('data-placement', 'boss_preview');
    expect(pro).toHaveTextContent('classroomBoss.preview.unlockAll');
    expect(screen.queryByTestId('boss-preview-used')).toBeNull();
  });

  it('Given the try is used, Then the sheet says when the class fought it and Pro is the primary action', () => {
    render(<BossPreviewSheet {...base} tries={{ status: 'ready', usedAt: '2026-11-03T10:00:00Z' }} />);
    expect(screen.queryByTestId('boss-preview-try')).toBeNull();
    expect(screen.getByTestId('boss-preview-used')).toHaveTextContent('classroomBoss.preview.usedOn');
    expect(screen.getByTestId('boss-preview-used')).toHaveTextContent('2026');
    expect(screen.getByTestId('teacher-pro-offer-compact')).toHaveAttribute('data-variant', 'primary');
  });

  it('Given the tries are still loading, Then no action that could flip is painted yet', () => {
    render(<BossPreviewSheet {...base} tries={{ status: 'loading' }} />);
    expect(screen.getByTestId('boss-preview-loading')).toBeInTheDocument();
    expect(screen.queryByTestId('boss-preview-try')).toBeNull();
    expect(screen.queryByTestId('boss-preview-used')).toBeNull();
    expect(mockTrack).not.toHaveBeenCalled();
  });

  it('Given the lookup failed, Then the teacher gets a retry, never a paywall in place of the try', () => {
    render(<BossPreviewSheet {...base} tries={{ status: 'error' }} />);
    expect(screen.queryByTestId('boss-preview-used')).toBeNull();
    fireEvent.click(screen.getByTestId('boss-preview-retry'));
    expect(base.onRetry).toHaveBeenCalled();
    expect(screen.getByTestId('teacher-pro-offer-compact')).not.toHaveAttribute('data-variant', 'primary');
  });

  it('Given no class is picked yet, Then the try names "your class"', () => {
    render(<BossPreviewSheet {...base} classroomName={undefined} tries={{ status: 'ready', usedAt: null }} />);
    expect(screen.getByTestId('boss-preview-try')).toHaveTextContent('classroomBoss.preview.tryCtaNoClass');
  });

  it('Given the tries resolve, Then boss_preview_opened fires once with whether the boss was tried', () => {
    const { rerender } = render(<BossPreviewSheet {...base} tries={{ status: 'loading' }} />);
    rerender(<BossPreviewSheet {...base} tries={{ status: 'ready', usedAt: '2026-11-03T10:00:00Z' }} />);
    rerender(<BossPreviewSheet {...base} tries={{ status: 'ready', usedAt: '2026-11-03T10:00:00Z' }} />);
    expect(mockTrack).toHaveBeenCalledTimes(1);
    expect(mockTrack).toHaveBeenCalledWith('boss_preview_opened', expect.objectContaining({ boss: 'msGrammar', locked: true, tried: true, surface: 'lobby' }));
  });

  it('Given the plan read failed, Then the try still shows but no Pro upsell does', () => {
    pro.known = false;
    render(<BossPreviewSheet {...base} tries={{ status: 'ready', usedAt: null }} />);
    expect(screen.getByTestId('boss-preview-try')).toBeInTheDocument();
    expect(screen.queryByTestId('teacher-pro-offer-compact')).toBeNull();
  });
});
