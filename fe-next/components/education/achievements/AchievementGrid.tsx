/**
 * AchievementGrid Component
 *
 * Grid display of all achievements with tier progress, organized by category.
 * Shows achievement icons, names, tier badges, progress bars, and filters.
 */

'use client';

import type { AchievementCategory } from '@/lib/supabase/education/types';

// ==============================================
// TYPES
// ==============================================

export interface Achievement {
  count: number;
  category: AchievementCategory;
  icon: string;
  nameKey: string;
  descriptionKey: string;
  isSecret: boolean;
}
