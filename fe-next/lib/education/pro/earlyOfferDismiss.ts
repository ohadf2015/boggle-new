import { approachingFreeTierLimit, type FreeTierUsage } from './approachingFreeTierLimit';

/** Session-only dismiss, shared by the home and class-page early Teacher Pro offers. */
export const EARLY_OFFER_DISMISS_KEY = 'lexi:teacherProEarlyOffer:dismissed';
/** Pre-shared-key class-page dismiss. Still honored so a mid-session deploy does not re-ask. */
export const LEGACY_CLASSROOM_OFFER_DISMISS_KEY = 'lexi:classroomProOffer:dismissed';

export function earlyOfferDismissedThisSession(): boolean {
  try {
    return (
      window.sessionStorage.getItem(EARLY_OFFER_DISMISS_KEY) === '1' ||
      window.sessionStorage.getItem(LEGACY_CLASSROOM_OFFER_DISMISS_KEY) === '1'
    );
  } catch {
    return false;
  }
}

export function dismissEarlyOfferThisSession(): void {
  try {
    window.sessionStorage.setItem(EARLY_OFFER_DISMISS_KEY, '1');
  } catch {
    /* private mode: hide for this mount only */
  }
}

/** Hidden after a session dismiss, unless the teacher is already close to a free-plan cap. */
export function shouldShowEarlyOffer(dismissed: boolean, usage?: FreeTierUsage): boolean {
  if (approachingFreeTierLimit(usage)) return true;
  return !dismissed;
}
