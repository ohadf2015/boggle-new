import { formatRewardMessage } from '@/utils/formatRewardMessage';

const t = (key: string, params?: Record<string, string | number>) => `${key}:${params?.amount}`;

describe('formatRewardMessage', () => {
  it('names life with words, not an emoji', () => {
    expect(formatRewardMessage({ lifeGained: 10 }, t)).toBe('wordHunt.survival.reward.life:10');
  });

  it('adds coins only when some were earned', () => {
    expect(formatRewardMessage({ lifeGained: 15, tokensGained: 2 }, t)).toBe('wordHunt.survival.reward.life:15 wordHunt.survival.reward.coins:2');
    expect(formatRewardMessage({ lifeGained: 5, tokensGained: 0 }, t)).toBe('wordHunt.survival.reward.life:5');
  });
});
