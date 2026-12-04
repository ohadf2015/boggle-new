import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LeaderboardRow } from '../LeaderboardRow';
import { getGlobalLeaderboardTier } from '@/lib/ranked/leaderboardTiers';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'he' }),
}));
vi.mock('@/components/Avatar', () => ({ default: () => <div data-testid="avatar" /> }));
vi.mock('@/components/friends/FriendQuickAction', () => ({ FriendQuickAction: () => <button type="button">add</button> }));
vi.mock('@/components/records/RecordHolderCrown', () => ({ RecordHolderCrown: () => null }));
vi.mock('@/components/players/PlayerSummaryDialog', () => ({ PlayerSummaryDialog: () => null }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));

const entry = { player_id: 'p4', display_name: '도윤이최고야', total_score: 4088, title: 'WORD_SEEKER' };

function renderRow(isCurrentUser = false) {
  return render(
    <ol>
      <LeaderboardRow entry={entry} rank={4} tier={getGlobalLeaderboardTier(4088)} isCurrentUser={isCurrentUser} language="en" />
    </ol>,
  );
}

describe('LeaderboardRow', () => {
  it('puts the title badge on its own line under the name, not beside it', () => {
    renderRow();
    const name = screen.getByTestId('leaderboard-row-name');
    const badge = screen.getByTestId('title-badge');
    expect(name).toHaveAttribute('dir', 'auto');
    expect(name.parentElement?.contains(badge)).toBe(false);
    expect(badge.className).toMatch(/max-w-full/);
  });

  it('shows the tier icon next to the score in the display font', () => {
    renderRow();
    const score = screen.getByTestId('leaderboard-row-score');
    expect(score).toHaveTextContent('4,088');
    expect(score.className).toMatch(/font-neo-display/);
    expect(score.className).not.toMatch(/font-mono/);
  });

  it('highlights your own row and score', () => {
    renderRow(true);
    expect(screen.getByTestId('leaderboard-row')).toHaveAttribute('aria-current', 'true');
    expect(screen.getByTestId('leaderboard-row-score').className).toMatch(/text-neo-cyan/);
  });
});
