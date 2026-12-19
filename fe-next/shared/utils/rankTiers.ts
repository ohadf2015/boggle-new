export interface RankTier {
  name: string;
  color: string;
  minRating: number;
}

/**
 * Rank tier thresholds (descending order for lookup).
 */
export const RANK_TIERS: RankTier[] = [
  { name: 'Grandmaster', color: '#FF1493', minRating: 2000 },
  { name: 'Master', color: '#8B5CF6', minRating: 1800 },
  { name: 'Diamond', color: '#00FFFF', minRating: 1600 },
  { name: 'Platinum', color: '#E5E4E2', minRating: 1400 },
  { name: 'Gold', color: '#FFD700', minRating: 1200 },
  { name: 'Silver', color: '#C0C0C0', minRating: 1000 },
  { name: 'Bronze', color: '#CD7F32', minRating: 800 },
];

const UNRANKED_TIER: RankTier = { name: 'Unranked', color: '#666', minRating: 0 };

/**
 * Get the rank tier for a given rating.
 */
export function getRankTier(rating: number): RankTier {
  for (const tier of RANK_TIERS) {
    if (rating >= tier.minRating) return tier;
  }
  return UNRANKED_TIER;
}
