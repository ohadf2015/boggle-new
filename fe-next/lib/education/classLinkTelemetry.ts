/**
 * "Send me my class link", step by step, so the check can read card -> tap -> email -> first student:
 *   growth:class_link_nudge_shown  { classroom_id, source }          card shown (teacher_home | class_setup | practice_run)
 *   growth:class_link_send_clicked { classroom_id, source }          its button pressed
 *   growth:class_link_send_result  { classroom_id, source, result }  sent | already (sent earlier today) | failed
 *   growth:class_link_send_result  { classroom_id, source: 'class_created', result }  server: the automatic send after a new class
 *   growth:class_link_opened       { classroom_id, page, source }    a teacher page opened from the email (game | sheet);
 *                                                                    source email_auto when it came from the automatic send
 * Sends go in teacher_lifecycle_sends (kind class_link). A first student is classroom_rounds player_count >= 2. Never sends the code.
 */
import { trackGrowthEvent } from '@/utils/growthTracking';
import { CLASS_LINK_AUTO_SRC, CLASS_LINK_CAMPAIGN } from './classLink';
import { beaconClassLinkNudge } from './capWallBeacon';

export type ClassLinkSource = 'teacher_home' | 'class_setup' | 'practice_run';
export type ClassLinkResult = 'sent' | 'already' | 'failed';

export function trackClassLinkShown(a: { classroomId: string; source: ClassLinkSource }): void {
  trackGrowthEvent('class_link_nudge_shown', { classroom_id: a.classroomId, source: a.source });
  beaconClassLinkNudge({ action: 'shown', classroomId: a.classroomId, source: a.source });
}

export function trackClassLinkClicked(a: { classroomId: string; source: ClassLinkSource }): void {
  trackGrowthEvent('class_link_send_clicked', { classroom_id: a.classroomId, source: a.source });
  beaconClassLinkNudge({ action: 'clicked', classroomId: a.classroomId, source: a.source });
}

export function trackClassLinkResult(a: { classroomId: string; source: ClassLinkSource; result: ClassLinkResult }): void {
  trackGrowthEvent('class_link_send_result', { classroom_id: a.classroomId, source: a.source, result: a.result });
}

/** Fires once when a teacher page opens from the class-link email. */
export function trackClassLinkOpenedFromUrl(search: URLSearchParams, page: 'game' | 'sheet'): boolean {
  if (search.get('utm_campaign') !== CLASS_LINK_CAMPAIGN) return false;
  const source = search.get('src') === CLASS_LINK_AUTO_SRC ? 'email_auto' : 'email';
  trackGrowthEvent('class_link_opened', { classroom_id: search.get('classroomId') ?? null, page, source });
  return true;
}
