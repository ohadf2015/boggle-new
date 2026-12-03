export interface RewardMessageParams {
  lifeGained: number;
  tokensGained?: number;
}

type RewardT = (key: string, params?: Record<string, string | number>) => string;

export function formatRewardMessage({ lifeGained, tokensGained = 0 }: RewardMessageParams, t: RewardT): string {
  const parts = [t('wordHunt.survival.reward.life', { amount: lifeGained })];
  if (tokensGained > 0) parts.push(t('wordHunt.survival.reward.coins', { amount: tokensGained }));
  return parts.join(' ');
}
