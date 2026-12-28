/**
 * Scoring Engine
 *
 * Calculates word scores and game results with combo bonuses.
 * Pure functions with no side effects - fully testable.
 *
 * Scoring Formula (exponential base scores):
 *   baseScore = lookup by word length: 2→5, 3→10, 4→20, 5→50, 6→100, 7→200, 8+→500
 *   comboBonus = floor(comboLevel * wordLengthFactor)
 *   totalScore = (baseScore + comboBonus) * fireRoundMultiplier * rarityMultiplier
 *
 * @see shared/utils/scoring.ts — single source of truth
 */

import { calculateWordScore as canonicalCalculateWordScore } from '@/shared/utils/scoring';

// ==========================================
// Scoring — re-exported from canonical source
// ==========================================

export const calculateWordScore = canonicalCalculateWordScore;
