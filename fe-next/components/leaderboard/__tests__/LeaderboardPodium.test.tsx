import { describe, it, expect, vi } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import LeaderboardPodium from '../LeaderboardPodium';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en' }),
}));

vi.mock('@/components/Avatar', () => ({
  default: (props: { customAvatar?: CustomAvatarConfig | null; userId?: string }) => (
    <div
      data-testid="avatar"
      data-custom-base={props.customAvatar?.base ?? 'none'}
      data-user-id={props.userId ?? 'none'}
    />
  ),
}));

vi.mock('@/components/players/PlayerSummaryDialog', () => ({
  PlayerSummaryDialog: ({ player, open }: { player: { id: string }; open: boolean }) =>
    open ? <div data-testid={`summary-${player.id}`} /> : null,
}));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));

const goldCfg = { base: 'GOLD' } as unknown as CustomAvatarConfig;

const entries = [
  { player_id: 'a', display_name: 'Ada', total_score: 3000, avatar_config: goldCfg },
  { player_id: 'b', display_name: 'Ben', total_score: 2000, avatar_config: null },
  { player_id: 'c', display_name: 'Cy', total_score: 1000, avatar_config: null },
];

describe('LeaderboardPodium', () => {
  it('renders the top three players', () => {
    render(<LeaderboardPodium entries={entries} language="en" />);
    expect(screen.getByText('Ada')).toBeInTheDocument();
    expect(screen.getByText('Ben')).toBeInTheDocument();
    expect(screen.getByText('Cy')).toBeInTheDocument();
  });

  it('arranges visually as 2nd · 1st · 3rd (champion centered)', () => {
    render(<LeaderboardPodium entries={entries} language="en" />);
    const steps = screen.getAllByTestId('podium-step');
    expect(steps.map((s) => s.getAttribute('data-rank'))).toEqual(['2', '1', '3']);
  });

  it('passes each player’s real avatar_config and a userId seed to Avatar', () => {
    render(<LeaderboardPodium entries={entries} language="en" />);
    const avatars = screen.getAllByTestId('avatar');
    // Champion's real config flows through.
    expect(avatars.some((a) => a.getAttribute('data-custom-base') === 'GOLD')).toBe(true);
    // Every avatar carries a per-player seed (no shared default face).
    expect(avatars.every((a) => a.getAttribute('data-user-id') !== 'none')).toBe(true);
  });

  it('marks the current user’s step', () => {
    render(<LeaderboardPodium entries={entries} language="en" currentUserId="b" />);
    const steps = screen.getAllByTestId('podium-step');
    const benStep = steps.find((s) => within(s).queryByText('Ben'));
    expect(benStep).toHaveAttribute('data-you', 'true');
  });

  it('does not crash with fewer than three entries', () => {
    render(<LeaderboardPodium entries={entries.slice(0, 2)} language="en" />);
    expect(screen.getAllByTestId('podium-step')).toHaveLength(2);
  });

  it('renders nothing with no entries', () => {
    const { container } = render(<LeaderboardPodium entries={[]} language="en" />);
    expect(container.firstChild).toBeNull();
  });

  it('renders the champion glow as non-interactive so it never blocks clicks', () => {
    render(<LeaderboardPodium entries={entries} language="en" />);
    const glow = screen.getByTestId('podium-champion-glow');
    expect(glow.className).toContain('pointer-events-none');
  });

  it('opens each player\'s summary card (which links the profile) on tap, your own spot included', () => {
    render(<LeaderboardPodium entries={entries} language="en" currentUserId="b" />);
    for (const [name, id] of [['Ada', 'a'], ['Ben', 'b'], ['Cy', 'c']] as const) {
      const trigger = screen.getByText(name).closest('[role="button"]') as HTMLElement;
      expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
      fireEvent.click(trigger);
      expect(screen.getByTestId(`summary-${id}`)).toBeInTheDocument();
    }
  });

  it('shouldKeepPodiumColumnsFromOverflowingOnNarrowViewports', () => {
    // GIVEN three podium steps on a phone-width row
    render(<LeaderboardPodium entries={entries} language="en" />);
    const root = screen.getByLabelText('leaderboard.topThree');
    const steps = screen.getAllByTestId('podium-step');

    // THEN the row can shrink and each step is width-capped (no awkward wrap)
    expect(root.className).toMatch(/flex/);
    expect(root.className).toMatch(/items-end/);
    expect(steps).toHaveLength(3);
    steps.forEach((step) => {
      expect(step.className).toMatch(/min-w-0/);
      expect(step.className).toMatch(/max-w-/);
    });
  });
});

describe('LeaderboardPodium on a phone', () => {
  it('never clips the champion crown or glow inside a scroll box', () => {
    const { container } = render(<LeaderboardPodium entries={entries} language="en" />);
    expect((container.firstChild as HTMLElement).className).not.toMatch(/overflow/);
  });

  it('lets names wrap to two lines in their own direction instead of cutting them', () => {
    render(<LeaderboardPodium entries={entries} language="en" />);
    const names = screen.getAllByTestId('podium-name');
    for (const n of names) {
      expect(n).toHaveAttribute('dir', 'auto');
      expect(n.className).toMatch(/line-clamp-2/);
      expect(n.className).not.toMatch(/\btruncate\b/);
    }
  });

  it('hangs the YOU chip below the avatar and pushes the name down to clear it', () => {
    render(<LeaderboardPodium entries={entries} language="en" currentUserId="b" />);
    expect(screen.getByTestId('podium-you-chip').className).toMatch(/-bottom-3/);
    const ben = screen.getByText('Ben');
    expect(ben.className).toMatch(/mt-4/);
  });
});

describe('LeaderboardPodium long handles', () => {
  it('offers a line break after an underscore so a handle splits between words', () => {
    render(<LeaderboardPodium entries={[{ player_id: 'x', display_name: 'sparkly_glitterdragon', total_score: 9 }]} language="en" />);
    const name = screen.getByTestId('podium-name');
    expect(name).toHaveTextContent('sparkly_glitterdragon');
    expect(name.querySelectorAll('wbr')).toHaveLength(1);
  });
});
