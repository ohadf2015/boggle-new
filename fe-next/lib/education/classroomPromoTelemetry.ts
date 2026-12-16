import { safeCapture } from '@/lib/education/telemetryCore';
import { trackGrowthEvent } from '@/utils/growthTracking';

/**
 * Google Classroom arrivals on the game side: the "LexiClash for classrooms" sheet.
 * Shown and tapped also go to Growth Radar's growth:* stream (viewed/completed pair).
 */
export type ClassroomPromoDismissVia = 'keep_playing' | 'backdrop' | 'escape';

function mirror(event: 'edu_classroom_promo_shown' | 'edu_classroom_promo_tapped', props: Record<string, unknown>): void {
  try {
    trackGrowthEvent(event, props);
  } catch {
    // Telemetry never breaks the sheet.
  }
}

export function trackClassroomPromoShown(path: string, showCount: number): void {
  const props = { path, show_count: showCount, look: 'sheet' };
  safeCapture('edu_classroom_promo_shown', props);
  mirror('edu_classroom_promo_shown', props);
}

export function trackClassroomPromoTapped(path: string): void {
  const props = { path, look: 'sheet' };
  safeCapture('edu_classroom_promo_tapped', props);
  mirror('edu_classroom_promo_tapped', props);
}

export function trackClassroomPromoDismissed(path: string, via: ClassroomPromoDismissVia): void {
  safeCapture('edu_classroom_promo_dismissed', { path, via, look: 'sheet' });
}
