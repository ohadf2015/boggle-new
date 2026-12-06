/**
 * Dismissal of the Teacher Pro offer under a brand-new class. Remembered per device for
 * 14 days, in the same slot the earlier class-ready card used, so a teacher who already
 * said "Not now" is not asked again by the redesigned card.
 */
export const CLASS_CREATED_OFFER_DISMISS_KEY = 'lexi:proTrialCardDismissed:class_created';
export const CLASS_CREATED_OFFER_DISMISS_MS = 14 * 24 * 60 * 60 * 1000;

export function classCreatedOfferDismissed(nowMs: number = Date.now()): boolean {
  try {
    const at = Number(window.localStorage.getItem(CLASS_CREATED_OFFER_DISMISS_KEY));
    return Number.isFinite(at) && at > 0 && nowMs - at < CLASS_CREATED_OFFER_DISMISS_MS;
  } catch {
    return false;
  }
}

export function dismissClassCreatedOffer(nowMs: number = Date.now()): void {
  try {
    window.localStorage.setItem(CLASS_CREATED_OFFER_DISMISS_KEY, String(nowMs));
  } catch {
    /* private mode: hide for this visit only */
  }
}
