/**
 * Education Module - Centralized Type Definitions
 *
 * This file contains all types used across the education module
 * to ensure consistency and reduce duplication.
 */

// ============================================
// LESSON TYPES
// ============================================

export interface LessonWord {
  word: string;
  definition?: string;
  hint?: string;
  difficulty: 'easy' | 'medium' | 'hard';
}
