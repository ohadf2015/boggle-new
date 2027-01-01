/**
 * DoubleGoldAdButton — end-of-game "Watch ad to DOUBLE your gold" CTA.
 *
 * Psychology: endowment + anchoring. Doubling a number the player just saw
 * earned converts higher than offering a flat amount.
 *
 * Behaviors:
 * - Does not render when canShowAd is false or bonusAmount <= 0.
 * - On ad complete, calls creditCoins(bonusAmount, reason) exactly once.
 * - After success, swaps to a "Doubled!" state and does not offer again.
 */
import { render, screen, act } from '@testing-library/react';

const creditCoinsMock = vi.fn().mockResolvedValue({ granted: 120, limitReached: false, newBalance: 1000 });
const showAdMock = vi.fn();
const trackOfferedMock = vi.fn();

let mockRewardedAdReturn: {
  status: string;
  canShowAd: boolean;
  isPlaceholderCooldown: boolean;
  _capturedOnReward?: () => void | Promise<void>;
  _capturedOpts?: Record<string, unknown>;
};

vi.mock('@/hooks/useRewardedAd', () => ({
  useRewardedAd: (opts: { onRewardEarned?: () => void | Promise<void> } = {}) => {
    mockRewardedAdReturn._capturedOnReward = opts.onRewardEarned;
    mockRewardedAdReturn._capturedOpts = opts;
    return {
      status: mockRewardedAdReturn.status,
      canShowAd: mockRewardedAdReturn.canShowAd,
      isPlaceholderCooldown: mockRewardedAdReturn.isPlaceholderCooldown,
      showAd: showAdMock,
      rewardAmount: 250,
      isPlaceholder: false,
    };
  },
}));

vi.mock('@/contexts/CoinContext', () => ({
  useCoinContext: () => ({ creditCoins: creditCoinsMock }),
}));

vi.mock('@/utils/growthTracking', () => ({
  trackRewardedAdOffered: (...args: unknown[]) => trackOfferedMock(...args),
}));

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, p?: Record<string, string | number>) => {
    if (p && 'amount' in p) return `${k}:${p.amount}`;
    return k;
  } }),
}));

import DoubleGoldAdButton from '../DoubleGoldAdButton';

describe('DoubleGoldAdButton', () => {
  beforeEach(() => {
    creditCoinsMock.mockClear();
    showAdMock.mockClear();
    trackOfferedMock.mockClear();
    mockRewardedAdReturn = {
      status: 'idle',
      canShowAd: true,
      isPlaceholderCooldown: false,
    };
  });

  it('renders nothing when bonusAmount <= 0', () => {
    const { container } = render(
      <DoubleGoldAdButton earnedAmount={0} surface="sp_results" />,
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders nothing when canShowAd is false', () => {
    mockRewardedAdReturn.canShowAd = false;
    const { container } = render(
      <DoubleGoldAdButton earnedAmount={120} surface="sp_results" />,
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders the button when offered and tracks the placement once', () => {
    render(<DoubleGoldAdButton earnedAmount={120} surface="sp_results" />);
    expect(screen.getByRole('button')).toBeInTheDocument();
    expect(trackOfferedMock).toHaveBeenCalledTimes(1);
    expect(trackOfferedMock).toHaveBeenCalledWith('sp_results', expect.any(Object));
  });

  it('awards exactly the earnedAmount as a bonus on reward (doubling)', async () => {
    render(<DoubleGoldAdButton earnedAmount={120} surface="sp_results" />);
    await act(async () => {
      await mockRewardedAdReturn._capturedOnReward?.();
    });
    expect(creditCoinsMock).toHaveBeenCalledTimes(1);
    expect(creditCoinsMock).toHaveBeenCalledWith(
      120,
      expect.stringContaining('Double'),
      expect.objectContaining({ surface: 'sp_results' }),
    );
  });

  // Results doubling is a high-intent moment — warm the slot so tap→ad is
  // instant, but only when there are actually coins to double (earnedAmount 0
  // must not burn a load for a hidden CTA).
  it('warms the ad slot only when there are coins to double', () => {
    render(<DoubleGoldAdButton earnedAmount={120} surface="sp_results" />);
    expect(mockRewardedAdReturn._capturedOpts).toMatchObject({ warm: true });
    render(<DoubleGoldAdButton earnedAmount={0} surface="sp_results" />);
    expect(mockRewardedAdReturn._capturedOpts).toMatchObject({ warm: false });
  });

  it('disappears after a successful double to prevent re-offering', async () => {
    const { container } = render(
      <DoubleGoldAdButton earnedAmount={120} surface="sp_results" />,
    );
    expect(container.firstChild).not.toBeNull();
    await act(async () => {
      await mockRewardedAdReturn._capturedOnReward?.();
    });
    expect(container.firstChild).toBeNull();
  });

  it('says the day\'s coins are used up when the double was not credited', async () => {
    creditCoinsMock.mockResolvedValueOnce({ granted: 0, limitReached: true, newBalance: 1000 });
    const onDoubled = vi.fn();
    render(<DoubleGoldAdButton earnedAmount={120} surface="sp_results" onDoubled={onDoubled} />);
    await act(async () => {
      await mockRewardedAdReturn._capturedOnReward?.();
    });
    expect(screen.getByTestId('coin-limit-line')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
    expect(onDoubled).not.toHaveBeenCalled();
  });
});
