/**
 * Teacher Pro funnel — the client-side steps.
 *
 * Full funnel (all `$host`-visible):
 *   trial_cta_view                 client  — Polar trial CTA rendered
 *   trial_cta_tap                  client  — trial CTA tap (HQ banner or upgrade page)
 *   checkout_started               server  — Polar checkout session created (paid or trial)
 *   checkout_url_reachable         server  — Polar checkout URL probed 2xx right after creation
 *   checkout_url_error             server  — Polar checkout URL probe failed / non-2xx after creation
 *   trial_activated                server  — Polar webhook status=trialing (teacher row upgraded)
 *   edu_pro_upgrade_clicked        client  — pricing page or dashboard *paid* CTA tap
 *   edu_pro_checkout_started       server  — /api/subscription/checkout made a paid Polar checkout
 *   checkout_return_landed         server  — teacher landed back with ?checkout=success, REGARDLESS
 *                                             of entitlement (not gated behind grant success)
 *   checkout_complete              server  — Polar webhook `subscription.active` not trialing
 *   edu_pro_checkout_succeeded     server  — Polar webhook `subscription.active` (authoritative)
 *   edu_pro_checkout_success_seen  client  — teacher landed back on Teacher HQ, Pro welcome shown
 *   edu_pro_checkout_return_landed server  — teacher landed back with ?checkout=success, REGARDLESS
 *                                             of entitlement. Compares against edu_pro_checkout_succeeded
 *                                             (webhook) to tell "webhook broken" from "user abandoned".
 *
 * `edu_pro_checkout_success_seen` deliberately does NOT reuse the webhook's name: the
 * webhook is the truth about money, the client step is only "the teacher saw it land".
 * The two return-landed names come only from /api/subscription/checkout-return, which
 * fires without cookie consent; this module mirrors them to Growth Radar and POSTs there.
 *
 * Never throws — a telemetry failure must never block a checkout click.
 *
 * Growth Radar mirror: the client steps are ALSO sent through trackGrowthEvent
 * (same event names, same source props) so Growth Radar's run_funnel can measure
 * landing → education_upsell_impression → edu_pro_upgrade_clicked → trial_cta_tap
 * next to the existing growth:* events. The bare PostHog names above are
 * unchanged; the mirror lands as `growth:<name>` (not in CANONICAL_DUAL_EMIT), so
 * PostHog dashboards that count the bare names never double-count. Server steps
 * (checkout_started, edu_pro_checkout_started, ...) stay server-side only.
 */

import posthog from '@/lib/analytics/lazyPosthog';
import { trackGrowthEvent, type GrowthEvent } from '@/utils/growthTracking';
import { checkoutIdFromSearch, normalizeCheckoutId } from '@/lib/education/checkoutReturn';
import {
  beaconProFunnelEvent,
  hasClientPostHogKey,
  reportMissingClientKey,
} from '@/lib/education/proFunnelBeacon';

type Capture = (event: string, props?: Record<string, unknown>) => void;

function safeCapture(event: string, props: Record<string, unknown>): void {
  // No client key baked into the bundle: PostHogProvider's init guard skips
  // init(), so a capture here would sit in lazyPosthog's queue until it is
  // silently dropped at MAX_QUEUE. Say so once, loudly, and take the durable
  // server path instead of the doomed queue (brain P0 38ac1a51).
  if (!hasClientPostHogKey()) {
    reportMissingClientKey('proFunnelTelemetry');
    beaconProFunnelEvent(event, props);
    return;
  }
  try {
    (posthog.capture as unknown as Capture)(event, props);
  } catch {
    /* analytics must never break the money path */
  }
}

/** Same step, same props, into Growth Radar's growth:* stream. Never throws. */
function mirrorToGrowth(event: GrowthEvent, props: Record<string, unknown>): void {
  try {
    trackGrowthEvent(event, { ...props });
  } catch {
    /* analytics must never break the money path */
  }
}

function captureStep(event: GrowthEvent, props: Record<string, unknown>): void {
  safeCapture(event, props);
  mirrorToGrowth(event, props);
}

export type ProUpgradeSource =
  | 'pricing_page'
  | 'dashboard_trial_lifecycle'
  | 'dashboard_trial_ended'
  | 'pro_gate_analytics'
  | 'pro_gate_reports'
  | 'pro_gate_pressureDials'
  | 'pro_gate_mastery'
  | 'pro_gate_missedPractice'
  | 'progress_report';

export type TrialCtaSource =
  | 'dashboard_trial_offer'
  | 'upgrade_page'
  | 'activation_checklist'
  | 'reports_teaser'
  | 'teacher_teaser'
  | 'access_success';

export function trackTrialCtaView(args: { source: TrialCtaSource }): void {
  captureStep('trial_cta_view', { source: args.source, product: 'teacher_pro' });
}

export function trackTrialCtaTap(args: { source: TrialCtaSource }): void {
  captureStep('trial_cta_tap', { source: args.source, product: 'teacher_pro' });
}

/**
 * Access trial urgent reminder banner shown (<=3 days remaining).
 * Fires at most once per actual display (ref guard in banner component).
 */
export function trackEduTrialReminderShown(args: { days_remaining: number }): void {
  captureStep('edu_trial_reminder_shown', {
    days_remaining: args.days_remaining,
    product: 'teacher_pro',
    placement: 'dashboard_trial_reminder',
  });
}

/**
 * Access trial urgent reminder CTA clicked (before starting Polar checkout).
 */
export function trackEduTrialReminderCtaClick(args: { days_remaining: number }): void {
  captureStep('edu_trial_reminder_cta_click', {
    days_remaining: args.days_remaining,
    product: 'teacher_pro',
    placement: 'dashboard_trial_reminder',
  });
}

/**
 * Polar card trial lifecycle banner on Teacher HQ — impression.
 * `urgent` marks the <=3-days variant (the day-10 expiring banner). Fires at
 * most once per display (ref guard in the banner components).
 */
export function trackTeacherTrialBannerShown(args: { days_remaining: number; urgent: boolean }): void {
  captureStep('teacher_trial_banner_shown', {
    days_remaining: args.days_remaining,
    urgent: args.urgent,
    product: 'teacher_pro',
    placement: 'dashboard_trial_lifecycle',
  });
}

/** Polar trial lifecycle banner — upgrade CTA tap toward the checkout path. */
export function trackTeacherTrialUpgradeClicked(args: { days_remaining: number; urgent: boolean }): void {
  captureStep('teacher_trial_upgrade_clicked', {
    days_remaining: args.days_remaining,
    urgent: args.urgent,
    product: 'teacher_pro',
    placement: 'dashboard_trial_lifecycle',
  });
}

export function trackEduProUpgradeClicked(args: { source: ProUpgradeSource }): void {
  captureStep('edu_pro_upgrade_clicked', { source: args.source });
  // Canonical conversion-funnel name (trial_start → checkout_open → checkout_complete → paid).
  safeCapture('checkout_open', { source: args.source, product: 'teacher_pro' });
}

/**
 * Mid-session ProGate impression. Distinct from `iap_viewed` (Growth Radar)
 * so HQ can count "free teacher hit a locked feature" without mixing in
 * class-cap / trial banners.
 */
export function trackProGateViewed(args: { feature: string }): void {
  safeCapture('pro_gate_viewed', { feature: args.feature, product: 'teacher_pro' });
}

/**
 * Mid-session ProGate Upgrade tap, immediately before Polar checkout POST.
 * `edu_pro_upgrade_clicked` still fires from useTeacherProCheckout — this
 * name is the feature-scoped pair to `pro_gate_viewed`.
 */
export function trackProUpgradeClicked(args: { feature: string }): void {
  safeCapture('pro_upgrade_clicked', { feature: args.feature, product: 'teacher_pro' });
}

/**
 * A teacher inside their live access trial is USING a Pro surface (not locked out of it).
 * Kept apart from `pro_gate_viewed` so "hit a locked feature" and "previewing Pro" never
 * share a number; the pair view -> upgrade tap is the trial-preview conversion funnel.
 */
export function trackProTrialPreviewViewed(args: { feature: string; days_left: number }): void {
  safeCapture('pro_trial_preview_viewed', { feature: args.feature, days_left: args.days_left, product: 'teacher_pro' });
}

export function trackProTrialPreviewUpgradeClicked(args: { feature: string; days_left: number }): void {
  safeCapture('pro_trial_preview_upgrade_clicked', { feature: args.feature, days_left: args.days_left, product: 'teacher_pro' });
}

/** Persistent HQ trial strip — impression. Not mirrored: name is HQ-only. */
export function trackTeacherTrialUpgradeCtaViewed(args: {
  trial_days_remaining: number;
}): void {
  safeCapture('teacher_trial_upgrade_cta_viewed', {
    trial_days_remaining: args.trial_days_remaining,
    product: 'teacher_pro',
  });
}

/** Persistent HQ trial strip — Polar checkout tap. */
export function trackTeacherTrialUpgradeCtaClicked(args: {
  trial_days_remaining: number;
}): void {
  safeCapture('teacher_trial_upgrade_cta_clicked', {
    trial_days_remaining: args.trial_days_remaining,
    product: 'teacher_pro',
  });
  safeCapture('checkout_open', {
    source: 'dashboard_trial_strip',
    trial_days_remaining: args.trial_days_remaining,
    product: 'teacher_pro',
  });
}

export const PRO_SUCCESS_SEEN_STORAGE_KEY = 'lexi_edu_pro_success_seen_at';
/** Same window as the welcome event: a reload is not a second return. */
export const RETURN_LANDED_STORAGE_KEY = 'lexi_edu_pro_return_landed_at';

let checkoutReturnBeacon: Promise<void> | null = null;

/** The in-flight return beacon, if any — so the UI can refresh Pro after the grant write. */
export function checkoutReturnBeaconPromise(): Promise<void> | null {
  return checkoutReturnBeacon;
}

/**
 * POST the return beacon even if the unsigned landing already recorded it.
 * After a teacher signs back in, this is what lets the server grant Pro.
 * Never throws.
 */
export function claimCheckoutReturn(checkoutId?: string | null): Promise<void> {
  let id = normalizeCheckoutId(checkoutId);
  let path: string | undefined;
  let url: string | null = null;
  if (typeof window !== 'undefined') {
    if (id === null) {
      try {
        id = checkoutIdFromSearch(window.location?.search ?? '');
      } catch {
        /* best-effort */
      }
    }
    try {
      path = window.location?.pathname;
      const href = window.location?.href;
      url = typeof href === 'string' && href.length <= 300 ? href : null;
    } catch {
      /* best-effort */
    }
  }
  if (typeof fetch !== 'function') {
    checkoutReturnBeacon = Promise.resolve();
    return checkoutReturnBeacon;
  }
  const req = fetch('/api/subscription/checkout-return', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      product: 'teacher_pro',
      provider: 'polar',
      ...(path ? { path } : {}),
      ...(id ? { checkout_id: id } : {}),
      ...(url ? { url } : {}),
    }),
    keepalive: true,
    credentials: 'same-origin',
  }).then(() => undefined, () => undefined);
  checkoutReturnBeacon = req;
  return req;
}
/** A reload within this window is the same return from checkout, not a new one. */
const SUCCESS_DEDUPE_MS = 24 * 3_600_000;

/**
 * Fire `edu_pro_checkout_success_seen` at most once per return from checkout.
 * `?checkout=success` survives a reload until the dialog is closed, so without
 * the flag every reload would count again. Returns whether it fired.
 */
export function trackEduProCheckoutSuccessSeen(now: number = Date.now()): boolean {
  let last: number | null = null;
  try {
    const raw = localStorage.getItem(PRO_SUCCESS_SEEN_STORAGE_KEY);
    last = raw ? Number(raw) : null;
  } catch {
    /* storage blocked — count it; a rare double beats a silent zero */
  }
  if (last !== null && Number.isFinite(last) && now - last < SUCCESS_DEDUPE_MS) return false;

  captureStep('edu_pro_checkout_success_seen', {});
  try {
    localStorage.setItem(PRO_SUCCESS_SEEN_STORAGE_KEY, String(now));
  } catch {
    /* best effort */
  }
  return true;
}

/**
 * Fire the return signal unconditionally on `?checkout=success`, before
 * entitlement is known. Unlike `trackEduProCheckoutSuccessSeen` (gated on
 * `hasPro`, so a broken webhook means it never fires), this always fires —
 * the only way to tell "webhook never landed" from "user abandoned on Polar".
 *
 * Two PostHog names, one step, both emitted by the server endpoint only:
 * `edu_pro_checkout_return_landed` is the funnel name, `checkout_return_landed` the QA one. Neither is the webhook
 * grant (`edu_pro_checkout_succeeded`), so a return is not a second conversion.
 * A reload inside 24h does not count again.
 */
export function trackEduProCheckoutReturnLanded(
  now: number = Date.now(),
  attribution?: { checkoutId?: string | null; url?: string | null },
): boolean {
  let last: number | null = null;
  try {
    const raw = localStorage.getItem(RETURN_LANDED_STORAGE_KEY);
    last = raw ? Number(raw) : null;
  } catch {
    /* storage blocked — count it; a rare double beats a silent zero */
  }
  if (last !== null && Number.isFinite(last) && now - last < SUCCESS_DEDUPE_MS) return false;

  // Polar substitutes {CHECKOUT_ID} in the success_url, so a real return carries
  // the exact session id; a stale bookmark has none. The server beacon resolves
  // the id to Polar's checkout status, which is what tells "webhook lost" apart
  // from "stale URL revisit".
  let checkoutId = normalizeCheckoutId(attribution?.checkoutId);
  let url = attribution?.url ?? null;
  if (typeof window !== 'undefined') {
    if (checkoutId === null) {
      try {
        checkoutId = checkoutIdFromSearch(window.location?.search ?? '');
      } catch {
        /* attribution is best-effort */
      }
    }
    if (url === null) {
      try {
        const href = window.location?.href;
        url = typeof href === 'string' && href.length <= 300 ? href : null;
      } catch {
        /* attribution is best-effort */
      }
    }
  }
  const attributionProps: Record<string, unknown> = {
    ...(checkoutId ? { checkout_id: checkoutId } : {}),
  };

  mirrorToGrowth('edu_pro_checkout_return_landed', attributionProps);
  try {
    if (typeof fetch === 'function') {
      const path = typeof window !== 'undefined' ? window.location?.pathname : undefined;
      checkoutReturnBeacon = fetch('/api/subscription/checkout-return', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product: 'teacher_pro',
          provider: 'polar',
          ...(path ? { path } : {}),
          ...(checkoutId ? { checkout_id: checkoutId } : {}),
          ...(url ? { url } : {}),
        }),
        keepalive: true,
        credentials: 'same-origin',
      }).then(() => undefined, () => undefined);
    }
  } catch {
    /* analytics must never block checkout return */
  }
  try {
    localStorage.setItem(RETURN_LANDED_STORAGE_KEY, String(now));
  } catch {
    /* best effort */
  }
  return true;
}

/**
 * Pro feature USE (not the funnel): the teacher assigned missed-words homework.
 * The answer to "what do Pro teachers actually do with it".
 */
export function trackEduProMissedHomeworkAssigned(args: {
  classroomId: string;
  studentCount: number;
  wordCount: number;
  lessonCount: number;
}): void {
  safeCapture('edu_pro_missed_homework_assigned', {
    classroom_id: args.classroomId,
    student_count: args.studentCount,
    word_count: args.wordCount,
    lesson_count: args.lessonCount,
  });
}

/** Placement for teacher_pro_upgrade_click — where the CTA lived. */
export type TeacherProUpgradePlacement =
  | 'teacher_upgrade'
  | 'education_packages'
  | 'education_compare_strip'
  | 'results_upsell'
  | 'classroom_results'
  | 'analytics_free_headline'
  | 'class_created'
  | 'class_report_button'
  | 'results_report_pdf'
  | 'certificates_full_class'
  | 'education_landing'
  | 'trial_ending_card'
  | 'teacher_desk'
  | 'other';

/**
 * Client click on any Teacher Pro CTA (education pages, results upsell, /teacher/upgrade).
 * Pairs with education_upsell_impression. Also mirrors to Growth Radar.
 */
export function trackTeacherProUpgradeClick(args: {
  page: string;
  locale: string;
  placement: TeacherProUpgradePlacement;
}): void {
  const props = { page: args.page, locale: args.locale, placement: args.placement };
  safeCapture('teacher_pro_upgrade_click', props);
  mirrorToGrowth('teacher_pro_upgrade_click', props);
  safeCapture('checkout_open', { source: args.placement, product: 'teacher_pro', page: args.page });
}

/** Fired immediately before POST /api/subscription/checkout. */
export function trackTeacherProCheckoutStarted(args: { trial: boolean; signed_in: boolean; source?: string | null }): void {
  const props = { trial: args.trial, signed_in: args.signed_in, ...(args.source ? { entry_source: args.source } : {}) };
  safeCapture('teacher_pro_checkout_started', props);
  mirrorToGrowth('teacher_pro_checkout_started', props);
  if (!args.trial) {
    safeCapture('checkout_open', { source: 'checkout_start', product: 'teacher_pro', trial: false });
  }
}

export type EduProCheckoutFailReason = 'network' | 'no_url' | 'unauthorized' | 'native_app' | `http_${number}`;

/** `origin: client` keeps these apart from the route's own server-side edu_pro_checkout_failed for the same 5xx. */
export function trackEduProCheckoutFailed(args: { reason: EduProCheckoutFailReason; placement: string; trial: boolean }): void {
  safeCapture('edu_pro_checkout_failed', {
    product: 'teacher_pro',
    provider: 'polar',
    reason: args.reason,
    placement: args.placement,
    trial: args.trial,
    origin: 'client',
  });
}

/** Fired when the checkout provider returns a redirect URL. */
export function trackTeacherProCheckoutRedirect(args?: { trial?: boolean }): void {
  const props = args?.trial !== undefined ? { trial: args.trial } : {};
  safeCapture('teacher_pro_checkout_redirect', props);
  mirrorToGrowth('teacher_pro_checkout_redirect', props);
}

/** Successful school quote form submit (for-schools or upgrade school tab). */
export function trackSchoolQuoteRequested(args: {
  page: string;
  locale: string;
  teachers: number;
}): void {
  const props = { page: args.page, locale: args.locale, teachers: args.teachers };
  safeCapture('school_quote_requested', props);
  mirrorToGrowth('school_quote_requested', props);
}

export type PrincipalShareSurface = 'for_schools' | 'teacher_upgrade' | 'for_principals';
export type PrincipalShareMethod = 'copy' | 'email' | 'native';

/**
 * The principal-facing page (/education/for-principals) was opened. `source` says
 * where the link came from: the `src` the teacher's share link carries
 * (teacher_upgrade | for_schools | for_principals), else `direct`.
 */
export function trackPrincipalPageViewed(args: {
  locale: string;
  source: string;
  utmSource?: string;
  utmCampaign?: string;
  hasRequester: boolean;
}): void {
  const props = {
    locale: args.locale,
    source: args.source,
    ...(args.utmSource ? { utm_source: args.utmSource } : {}),
    ...(args.utmCampaign ? { utm_campaign: args.utmCampaign } : {}),
    has_requester: args.hasRequester,
    product: 'school_plan',
  };
  safeCapture('principal_page_viewed', props);
  mirrorToGrowth('principal_page_viewed', props);
}

/** A teacher tapped "send this to your principal" (copy link / email / native share). */
export function trackPrincipalShareClicked(args: {
  surface: PrincipalShareSurface;
  method: PrincipalShareMethod;
  locale: string;
}): void {
  const props = { surface: args.surface, method: args.method, locale: args.locale, product: 'school_plan' };
  safeCapture('principal_share_clicked', props);
  mirrorToGrowth('principal_share_clicked', props);
}

/** A CTA on the principal page: the school quote form, or the single-teacher Teacher Pro link. */
export function trackPrincipalPageCtaClicked(args: { cta: 'quote_form' | 'teacher_pro' | 'student_data'; locale: string }): void {
  const props = { cta: args.cta, locale: args.locale, product: 'school_plan' };
  safeCapture('principal_page_cta_clicked', props);
  mirrorToGrowth('principal_page_cta_clicked', props);
}

/**
 * HQ expired-trial banner impression. Same `trial_expired` name as the Polar
 * webhook lapse — distinguished by `surface: hq_banner`. Not mirrored:
 * Growth Radar already counts iap_viewed on this strip.
 */
export function trackTrialExpiredShown(args: { source: 'dashboard_trial_ended' }): void {
  safeCapture('trial_expired', {
    source: args.source,
    product: 'teacher_pro',
    provider: 'polar',
    surface: 'hq_banner',
  });
}

/**
 * Retry-payment tap on the past-due banner. The dunning path's one
 * teacher-initiated step: pairs the server-side `subscription_past_due` /
 * `payment_recovered` pair with "did the human actually click". Not mirrored:
 * the Growth Radar funnel ends at conversion, recovery is a billing metric.
 */
export function trackRecoveryClicked(args: { surface: 'payment_failed_banner' }): void {
  const props = {
    surface: args.surface,
    product: 'teacher_pro',
    provider: 'polar',
  };
  safeCapture('recovery_clicked', props);
  // The name the recovery dashboard counts. Keep recovery_clicked so the
  // existing banner series does not go dark.
  safeCapture('recovery_cta_clicked', props);
}

export const trackRecoveryCtaClicked = trackRecoveryClicked;

export type TeacherPlanGateShownArgs = {
  surface: 'classroom_create' | 'student_enroll';
  limit_type: 'classrooms' | 'students';
};

/**
 * Free-tier usage wall impression (class or student cap). Distinct from
 * `pro_gate_viewed` (feature lock) and `iap_viewed` (Growth Radar).
 */
export function trackTeacherPlanGateShown(args: TeacherPlanGateShownArgs): void {
  safeCapture('teacher_plan_gate_shown', {
    surface: args.surface,
    limit_type: args.limit_type,
    product: 'teacher_pro',
  });
}

/**
 * Pre-cancel retention interstitial shown (Teacher Pro, active or trialing).
 * The teacher opened the manage/cancel path and saw the pause/discount offer
 * instead of landing straight on the Polar portal's raw cancel. Fires once per
 * open; the dialog owns when it opens.
 */
export function trackTrialCancelOfferViewed(args: { status: string }): void {
  captureStep('trial_cancel_offer_viewed', {
    status: args.status,
    product: 'teacher_pro',
    provider: 'polar',
  });
}

/** One-click offer taken on the interstitial: `pause` (1 month) or `discount` (50% off 3 months). */
export function trackTrialCancelOfferAccepted(args: { offer: 'pause' | 'discount' | 'keep_pro'; status: string }): void {
  captureStep('trial_cancel_offer_accepted', {
    offer: args.offer,
    status: args.status,
    product: 'teacher_pro',
    provider: 'polar',
  });
}

/** The teacher passed on both offers and continued to the Polar portal cancel. */
export function trackTrialCancelOfferDismissed(args: { status: string }): void {
  captureStep('trial_cancel_offer_dismissed', {
    status: args.status,
    product: 'teacher_pro',
    provider: 'polar',
  });
}

/** Upgrade tap on the usage-wall sheet, immediately before Polar checkout POST. */
export function trackTeacherPlanGateUpgradeClick(args: TeacherPlanGateShownArgs): void {
  safeCapture('teacher_plan_gate_upgrade_click', {
    surface: args.surface,
    limit_type: args.limit_type,
    product: 'teacher_pro',
  });
  safeCapture('checkout_open', {
    source: 'plan_gate',
    surface: args.surface,
    limit_type: args.limit_type,
    product: 'teacher_pro',
  });
}
