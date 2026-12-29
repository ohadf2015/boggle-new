/**
 * Ranking Style Utilities
 * Single source of truth for all rank-based styling in the application
 *
 * Consolidates duplicated getRankIcon, getRankStyle, getRankBgColor, etc.
 * from multiple components into reusable utility functions.
 */

// Re-export confetti colors for convenience
export { RANK_COLORS as RANK_CONFETTI_COLORS } from './confettiUtils';

// ============================================================
// RANK ICONS
// ============================================================

/**
 * Get rank icon as a string (emoji or number)
 * @param index - 0-based index (0 = 1st place)
 * @returns Emoji for top 3, otherwise "#N" string
 */
export function getRankIconString(index: number): string {
  if (index === 0) return '🥇';
  if (index === 1) return '🥈';
  if (index === 2) return '🥉';
  return `#${index + 1}`;
}

/**
 * Get rank display text for leaderboards
 * Same as getRankIconString but with explicit rank param (1-based)
 * @param rank - 1-based rank (1 = 1st place)
 * @returns Emoji for top 3, otherwise "#N" string
 */
export function getRankDisplay(rank: number): string {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return `#${rank}`;
}

// ============================================================
// RANK STYLES - Neo-Brutalist Theme
// ============================================================

/**
 * Get rank style for leaderboard items
 * @param index - 0-based index (0 = 1st place)
 * @returns Tailwind classes for background, text, and border
 */
export function getRankStyle(index: number): string {
  if (index === 0) return 'bg-amber-400 text-neo-black border-neo-black';
  if (index === 1) return 'bg-slate-300 text-neo-black border-neo-black';
  if (index === 2) return 'bg-amber-500 text-neo-black border-neo-black';
  return 'bg-neo-cream text-neo-black border-neo-black';
}

/**
 * Get card style for results player cards
 * @param index - 0-based index (0 = 1st place)
 * @returns Tailwind classes for the card wrapper
 */
export function getCardStyle(index: number): string {
  if (index === 0) return 'bg-amber-400 border-neo-black';
  if (index === 1) return 'bg-slate-200 border-neo-black';
  if (index === 2) return 'bg-amber-500 border-neo-black';
  return 'bg-neo-cream border-neo-black';
}
