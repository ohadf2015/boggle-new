export interface AchievementPayload {
  key: string;
  icon: string;
  /** Achievement count for tier calculation (GOLD/PLATINUM cinematics) */
  count?: number;
}
