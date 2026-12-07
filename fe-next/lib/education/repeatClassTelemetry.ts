/**
 * "Same class, same time", step by step, so the twice-weekly check can read reminder -> open -> class played:
 *   growth:repeat_class_nudge_shown   { classroom_id, weeks_ago }  Teacher Home card shown
 *   growth:repeat_class_nudge_clicked { classroom_id, weeks_ago }  its Start button pressed
 *   growth:repeat_class_opened        { classroom_id, source }     the game page opened from the email (source=email)
 * Sends go in teacher_lifecycle_sends (kind repeat_class); the class played is classroom_rounds. Never sends the join code.
 */
import { trackGrowthEvent } from '@/utils/growthTracking';
import { REPEAT_CLASS_CAMPAIGN } from './repeatClass';

export function trackRepeatClassNudgeShown(args: { classroomId: string; weeksAgo: number }): void {
  trackGrowthEvent('repeat_class_nudge_shown', { classroom_id: args.classroomId, weeks_ago: args.weeksAgo });
}

export function trackRepeatClassNudgeClicked(args: { classroomId: string; weeksAgo: number }): void {
  trackGrowthEvent('repeat_class_nudge_clicked', { classroom_id: args.classroomId, weeks_ago: args.weeksAgo });
}

/** Fires once when the classroom game page opens from the reminder email link. */
export function trackRepeatClassOpenedFromUrl(search: URLSearchParams): boolean {
  if (search.get('utm_campaign') !== REPEAT_CLASS_CAMPAIGN) return false;
  trackGrowthEvent('repeat_class_opened', { classroom_id: search.get('classroomId') ?? null, source: 'email' });
  return true;
}
