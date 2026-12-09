import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ReferralCard } from '../ReferralCard';

const { getWithAuth, trackShare } = vi.hoisted(() => ({ getWithAuth: vi.fn(), trackShare: vi.fn() }));

vi.mock('@/utils/authFetch', () => ({ getWithAuth }));
vi.mock('@/utils/growthTracking', () => ({ trackShare }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en' }) }));
vi.mock('@/components/Avatar', () => ({ default: () => <span data-testid="avatar" /> }));
vi.mock('@/components/ui/Loader', () => ({ Loader: () => <span data-testid="loader" /> }));

const referral = (i: number, rewarded = false) => ({
  id: `u${i}`, username: `user${i}`, display_name: `Friend ${i}`, avatar_emoji: '', avatar_color: '',
  created_at: '2026-12-01', referred_games_played: i, reward_granted: rewarded,
});

const respond = (referrals: ReturnType<typeof referral>[]) =>
  getWithAuth.mockResolvedValue({
    ok: true,
    json: async () => ({
      success: true,
      data: { referralCode: 'LEXI42', referralCount: referrals.length, referralRewardXp: 350, shareUrl: 'https://x.test/r/LEXI42', referrals },
    }),
  });

describe('ReferralCard', () => {
  beforeEach(() => vi.clearAllMocks());

  it('Given referral data, Then code, counts and the first six referrals render with an overflow chip', async () => {
    respond([referral(1, true), ...[2, 3, 4, 5, 6, 7].map((i) => referral(i))]);
    render(<ReferralCard />);
    expect(await screen.findByText('LEXI42')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getByText('350')).toBeInTheDocument();
    expect(screen.getAllByTestId('avatar')).toHaveLength(6);
    expect(screen.getByText('+1')).toBeInTheDocument();
  });

  it('Given no referrals, Then the empty message renders', async () => {
    respond([]);
    render(<ReferralCard />);
    expect(await screen.findByText('profile.noReferralsYet')).toBeInTheDocument();
  });

  it('When copy is tapped, Then the link is copied and the button reads copied', async () => {
    respond([]);
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<ReferralCard />);
    fireEvent.click(await screen.findByText('common.copy'));
    await waitFor(() => expect(screen.getByText('common.copied')).toBeInTheDocument());
    expect(writeText).toHaveBeenCalledWith('https://x.test/r/LEXI42');
    expect(trackShare).toHaveBeenCalledWith('copy');
  });

  it('When the rewards toggle is tapped, Then the reward tiers show', async () => {
    respond([]);
    render(<ReferralCard />);
    fireEvent.click(await screen.findByText(/profile.referralRewards/));
    expect(screen.getByText('+200 XP')).toBeInTheDocument();
  });

  it('Given the request fails, Then the error message renders', async () => {
    getWithAuth.mockResolvedValue({ ok: false });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<ReferralCard />);
    expect(await screen.findByText('Failed to fetch referral data')).toBeInTheDocument();
  });
});
