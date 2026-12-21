/**
 * Shared Teacher Pro checkout trial decision.
 *
 * At-cap callers used to post `trial: false` and the route trusted that,
 * so a teacher who had never put a card down was sent to a paid checkout.
 * The route still refuses a second Polar trial (`polarTrialBlocked`).
 */
import { polarTrialPlan } from '@/lib/education/pro/accessTrialCheckout';
import { TEACHER_PRO_TRIAL_DAYS } from '@/lib/education/pro/trialDays';

export const AT_CAP_CHECKOUT_PLACEMENTS = [
  'class_limit_modal',
  'student_limit_modal',
  'class_cap_meter',
  'student_cap_dashboard',
  'student_cap_classroom_card',
  'ai_list_limit',
  'live_game_limit_card',
] as const;

export type AtCapCheckoutPlacement = (typeof AT_CAP_CHECKOUT_PLACEMENTS)[number];

const AT_CAP = new Set<string>(AT_CAP_CHECKOUT_PLACEMENTS);

export function isAtCapCheckoutPlacement(placement: unknown): placement is AtCapCheckoutPlacement {
  return typeof placement === 'string' && AT_CAP.has(placement);
}

/** Body flag the shared checkout POST should send. Cap walls always ask. */
export function sharedCheckoutTrialFlag(args: {
  trial?: boolean;
  placement?: string | null;
}): boolean {
  if (isAtCapCheckoutPlacement(args.placement)) return true;
  return args.trial === true;
}

/**
 * What Polar should open. A cap wall that asked (even with `trial: false`)
 * gets a trial unless a Polar trial was already used. An ended access window
 * does not count as that use — it never took a card. Other placements keep
 * the existing rule: an ended access window is a straight $9/mo checkout.
 */
export function resolveSharedCheckoutTrial(args: {
  placement?: string | null;
  requestedTrial: boolean;
  accessTrialExpiresAt: string | null;
  polarTrialBlocked: boolean;
  nowMs: number;
}): { allowTrial: boolean; trialDays?: number } {
  const ask = sharedCheckoutTrialFlag({ trial: args.requestedTrial, placement: args.placement });
  if (!ask || args.polarTrialBlocked) return { allowTrial: false };
  const plan = polarTrialPlan(args.accessTrialExpiresAt, args.nowMs);
  if (plan.days > 0) return { allowTrial: true, trialDays: plan.days };
  if (isAtCapCheckoutPlacement(args.placement)) {
    return { allowTrial: true, trialDays: TEACHER_PRO_TRIAL_DAYS };
  }
  return { allowTrial: false };
}
