/**
 * XP & Leveling System Manager
 * Handles XP calculation, level progression, and rewards
 */

import { xpForLevel, levelFromXp } from '@/shared/xp/levelCurve';

// XP Configuration
export const XP_CONFIG = {
  // Base XP rewards
  GAME_COMPLETION: 50,    // Base XP for completing a game
  SCORE_MULTIPLIER: 0.15, // XP per point scored (reduced from 0.5 to prevent inflation)
  WIN_BONUS: 50,          // Bonus XP for winning (1st place in multiplayer)
  ACHIEVEMENT_XP: 100,    // XP per achievement earned in-game

  // Per-game XP caps
  SINGLEPLAYER_CAP: 300,  // Max XP from a single singleplayer game
  MULTIPLAYER_CAP: 400,   // Max XP from a single multiplayer game
  ACHIEVEMENT_CAP: 200,   // Max achievement XP per game (2 achievements worth)

  // Daily XP cap thresholds (applied server-side in increment_player_xp)
  DAILY_FULL_RATE: 1500,     // First 1500 XP/day at 100%
  DAILY_HALF_RATE: 3000,     // 1500-3000 XP/day at 50%
  // Above 3000 XP/day: 25% rate

  // Level-based diminishing returns
  DIMINISHING_RETURNS: {
    25: 1.0,   // Levels 1-25: 100%
    50: 0.85,  // Levels 26-50: 85%
    75: 0.70,  // Levels 51-75: 70%
    100: 0.55, // Levels 76-100: 55%
  } as Record<number, number>,

  // Max level (optional cap)
  MAX_LEVEL: 100,
} as const;

// Prestige System Configuration
export const PRESTIGE_CONFIG = {
  MAX_PRESTIGE: 5,
  REQUIRED_LEVEL: 100, // Must be max level to prestige

  // XP multipliers for each prestige level
  MULTIPLIERS: {
    0: 1.00,
    1: 1.05,
    2: 1.10,
    3: 1.15,
    4: 1.20,
    5: 1.25,
  } as Record<number, number>,

  // Exclusive titles for each prestige level
  TITLES: {
    1: 'ASCENDED_ONE',
    2: 'TWICE_RISEN',
    3: 'THRICE_BLESSED',
    4: 'ETERNAL_WARRIOR',
    5: 'LEXICON_IMMORTAL',
  } as Record<number, string>,

  // Display info for prestige levels
  DISPLAY: {
    1: { name: 'Prestige I', color: '#CD7F32', icon: '⭐' },    // Bronze
    2: { name: 'Prestige II', color: '#C0C0C0', icon: '🌟' },   // Silver
    3: { name: 'Prestige III', color: '#FFD700', icon: '✨' },  // Gold
    4: { name: 'Prestige IV', color: '#B9F2FF', icon: '💫' },   // Diamond
    5: { name: 'Prestige V', color: '#9B59B6', icon: '🌌' },    // Cosmic
  } as Record<number, { name: string; color: string; icon: string }>,
} as const;

// Player titles unlocked at specific levels
export const LEVEL_TITLES: Record<number, string | null> = {
  1: null,
  5: 'WORD_SEEKER',
  10: 'LETTER_SCOUT',
  15: 'VOCAB_WARRIOR',
  20: 'WORD_KNIGHT',
  25: 'LEXICAL_MASTER',
  35: 'DICTIONARY_LORD',
  50: 'WORD_LEGEND',
  75: 'LEXICON_KING',
  90: 'GRANDMASTER',
  100: 'ETERNAL_CHAMPION',
};

export interface GameStats {
  score?: number;
  isWinner?: boolean;
  achievementCount?: number;
  playerCount?: number;
}

export interface XpBreakdown {
  gameCompletion: number;
  scoreXp: number;
  winBonus: number;
  achievementXp: number;
}

export interface XpResult {
  totalXp: number;
  breakdown: XpBreakdown;
}

export interface XpProgress {
  currentLevel: number;
  totalXp: number;
  currentLevelXp: number;
  nextLevelXp: number;
  xpInCurrentLevel: number;
  xpNeededForNextLevel: number;
  progressPercent: number;
  isMaxLevel: boolean;
}

export interface LevelUpResult {
  leveledUp: boolean;
  levelsGained: number;
  newTitles: string[];
  newLevel?: number;
}

/**
 * Calculate XP earned from a game (with per-game caps)
 */
export function calculateGameXp(gameStats: GameStats): XpResult {
  const { score = 0, isWinner = false, achievementCount = 0, playerCount = 1 } = gameStats;

  const breakdown: XpBreakdown = {
    gameCompletion: XP_CONFIG.GAME_COMPLETION,
    scoreXp: Math.round(score * XP_CONFIG.SCORE_MULTIPLIER),
    winBonus: 0,
    achievementXp: Math.min(achievementCount * XP_CONFIG.ACHIEVEMENT_XP, XP_CONFIG.ACHIEVEMENT_CAP),
  };

  // Only award win bonus for multiplayer games
  if (isWinner && playerCount > 1) {
    breakdown.winBonus = XP_CONFIG.WIN_BONUS;
  }

  const rawTotal = breakdown.gameCompletion + breakdown.scoreXp + breakdown.winBonus + breakdown.achievementXp;

  // Apply per-game cap based on mode
  const isMultiplayer = playerCount > 1;
  const cap = isMultiplayer ? XP_CONFIG.MULTIPLAYER_CAP : XP_CONFIG.SINGLEPLAYER_CAP;
  const totalXp = Math.min(rawTotal, cap);

  return {
    totalXp,
    breakdown,
  };
}

/** At least one OTHER non-bot player; a bot-only game earns solo-rate XP instead (playerStats.ts). */
export function hasRealOpponent(realPlayerCount: number | null | undefined): boolean {
  return (realPlayerCount ?? 0) >= 2;
}

export function getXpForLevel(level: number): number {
  return xpForLevel(level);
}

export function getLevelFromXp(totalXp: number): number {
  return levelFromXp(totalXp);
}

/**
 * Get detailed XP progress information
 */
export function getXpProgress(totalXp: number): XpProgress {
  const currentLevel = getLevelFromXp(totalXp);
  const isMaxLevel = currentLevel >= XP_CONFIG.MAX_LEVEL;

  const currentLevelXp = getXpForLevel(currentLevel);
  const nextLevelXp = isMaxLevel ? currentLevelXp : getXpForLevel(currentLevel + 1);

  const xpInCurrentLevel = totalXp - currentLevelXp;
  const xpNeededForNextLevel = nextLevelXp - currentLevelXp;

  const progressPercent = isMaxLevel
    ? 100
    : Math.round((xpInCurrentLevel / xpNeededForNextLevel) * 100);

  return {
    currentLevel,
    totalXp,
    currentLevelXp,
    nextLevelXp,
    xpInCurrentLevel,
    xpNeededForNextLevel,
    progressPercent,
    isMaxLevel,
  };
}

/**
 * Get title unlocked at a specific level (if any)
 */
export function getTitleForLevel(level: number): string | null {
  // Find the highest title at or below this level
  const levelTitles = Object.entries(LEVEL_TITLES)
    .filter(([lvl, title]) => title !== null && parseInt(lvl) <= level)
    .sort((a, b) => parseInt(b[0]) - parseInt(a[0]));

  return levelTitles.length > 0 ? levelTitles[0][1] : null;
}

/**
 * Check if a level up occurred and return new unlocks
 */
export function checkLevelUp(oldLevel: number, newLevel: number): LevelUpResult {
  if (newLevel <= oldLevel) {
    return {
      leveledUp: false,
      levelsGained: 0,
      newTitles: [],
    };
  }

  // Find titles unlocked between old and new level
  const newTitles = Object.entries(LEVEL_TITLES)
    .filter(([lvl, title]) => {
      const levelNum = parseInt(lvl);
      return title !== null && levelNum > oldLevel && levelNum <= newLevel;
    })
    .map(([, title]) => title as string);

  return {
    leveledUp: true,
    levelsGained: newLevel - oldLevel,
    newTitles,
    newLevel,
  };
}

// ==================== PRESTIGE SYSTEM ====================

export interface PrestigeReward {
  type: 'title' | 'multiplier' | 'border' | 'icon';
  value: string;
  displayName: string;
  description: string;
  icon: string;
}

/**
 * Check if a player can prestige
 * Requires max level (100) and not at max prestige (5)
 */
export function canPrestige(currentLevel: number, currentPrestige: number): boolean {
  return currentLevel >= PRESTIGE_CONFIG.REQUIRED_LEVEL &&
         currentPrestige < PRESTIGE_CONFIG.MAX_PRESTIGE;
}

/**
 * Get the rewards for the next prestige level
 */
export function getNextPrestigeRewards(currentPrestige: number): PrestigeReward[] {
  if (currentPrestige >= PRESTIGE_CONFIG.MAX_PRESTIGE) {
    return [];
  }

  const nextLevel = currentPrestige + 1;
  const rewards: PrestigeReward[] = [];

  // Title reward
  if (PRESTIGE_CONFIG.TITLES[nextLevel]) {
    rewards.push({
      type: 'title',
      value: PRESTIGE_CONFIG.TITLES[nextLevel],
      displayName: formatTitleName(PRESTIGE_CONFIG.TITLES[nextLevel]),
      description: `Exclusive title for Prestige ${toRoman(nextLevel)}`,
      icon: PRESTIGE_CONFIG.DISPLAY[nextLevel]?.icon || '⭐',
    });
  }

  // Multiplier reward
  const multiplier = PRESTIGE_CONFIG.MULTIPLIERS[nextLevel];
  if (multiplier && multiplier > 1) {
    const bonus = Math.round((multiplier - 1) * 100);
    rewards.push({
      type: 'multiplier',
      value: multiplier.toString(),
      displayName: `+${bonus}% XP Bonus`,
      description: `Earn ${bonus}% more XP on all games`,
      icon: '🔥',
    });
  }

  // Border reward (all prestige levels)
  const borderNames: Record<number, string> = {
    1: 'Bronze Prestige Border',
    2: 'Silver Prestige Border',
    3: 'Gold Prestige Border',
    4: 'Diamond Prestige Border',
    5: 'Cosmic Prestige Border',
  };

  rewards.push({
    type: 'border',
    value: `prestige_${['bronze', 'silver', 'gold', 'diamond', 'cosmic'][nextLevel - 1]}`,
    displayName: borderNames[nextLevel],
    description: 'Exclusive profile border',
    icon: ['🥉', '🥈', '🥇', '💎', '🌈'][nextLevel - 1],
  });

  return rewards;
}

/**
 * Format title name from constant to display name
 * e.g., "ASCENDED_ONE" -> "Ascended One"
 */
function formatTitleName(title: string): string {
  return title
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Convert number to Roman numeral (for prestige display)
 */
export function toRoman(num: number): string {
  const romanNumerals: [number, string][] = [
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];

  let result = '';
  for (const [value, numeral] of romanNumerals) {
    while (num >= value) {
      result += numeral;
      num -= value;
    }
  }
  return result;
}
