'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import type { SubscriptionSource } from '@/lib/education/proGrant';
import { readTeacherPlanAccess, type TeacherPlanAccess } from '@/lib/education/teacherPlanRule';
import { fetchStatus, type StatusBody } from '@/lib/education/teacherProStatusRead';

export interface TeacherProGrant {
  id: string;
  expires_at: string;
  days: number;
  note: string | null;
  /** True once the one-time "you're on Pro" celebration has been shown. */
  welcomed: boolean;
  /** A paid one-time year, not a gift. */
  paid_year?: boolean;
}

export type TeacherProStatus = 'active' | 'past_due' | 'canceled' | 'paused' | 'trialing';

export interface TeacherProState {
  hasPro: boolean;
  /** What the teacher may do: 'needs_card' sees the teaser. Null (unknown) lets them through. */
  planAccess: TeacherPlanAccess | null;
  loading: boolean;
  /** Where Pro comes from: the payment provider or a complimentary admin grant. */
  source: SubscriptionSource;
  /** Provider status. `trialing` is the Polar Teacher Pro trial, not access. */
  status: TeacherProStatus;
  /** Renewal date (provider) or hard end date (grant). */
  periodEnd: string | null;
  /** ISO Polar trial end while status is trialing, else null. */
  trialExpires: string | null;
  /** They cancelled: the plan (or trial) ends at periodEnd and nothing more is charged. */
  cancelAtPeriodEnd: boolean;
  /** The one-tap reason chip they picked after cancelling, else null (chips already answered when set). */
  cancelReason: string | null;
  /** ISO end of the live ACCESS trial (no card, no Pro entitlement), else null. */
  accessTrialExpires: string | null;
  /** The free access trial is known to have ended: no trial offer, straight to paid. */
  accessTrialEnded: boolean;
  /** Has a free access window but never ran a class game: the 14 days start at the first one. */
  accessTrialWaiting?: boolean;
  /** A Polar trial was started. Hides the free-trial CTA after it ends. */
  trialUsed: boolean;
  /** Ran a real class game (2+ players) at any time; null when unknown. Gates the trial offer on Home. */
  ranClassGame: boolean | null;
  /** Free plan: real class games started this calendar month (UTC); null when Pro or unknown. */
  liveGamesUsedMonth?: number | null;
  /** True only after a successful status read. A failure must not look like "never trialed". */
  known: boolean;
  /** The complimentary grant record, when Pro is (or was) a gift. */
  grant: TeacherProGrant | null;
  /** A gift that has run out — the teacher is free again and should be told why. */
  grantExpired: boolean;
  /** Polar customer portal for a paying teacher, when the status read returned one. */
  portalUrl: string | null;
  /** Started Polar checkout in the last 14 days without completing it. */
  pendingCheckout: boolean;
  /** Mode of that pending checkout. Null when there is none. */
  pendingCheckoutMode: 'trial' | 'paid' | null;
  /** ISO time of the latest pending checkout_started, else null. */
  pendingCheckoutStartedAt: string | null;
  /** One-tap reason already stored for that pending checkout, else null. */
  checkoutAbandonReason: string | null;
  /** Re-read the entitlement (after a grant lands, after checkout returns). */
  refresh: () => Promise<void>;
}

const FREE: Omit<TeacherProState, 'loading' | 'refresh'> = {
  hasPro: false, planAccess: null, source: 'polar', status: 'active', periodEnd: null, trialExpires: null, cancelAtPeriodEnd: false, cancelReason: null, accessTrialExpires: null, accessTrialEnded: false, accessTrialWaiting: false, trialUsed: false, ranClassGame: null, liveGamesUsedMonth: null, known: false, grant: null, grantExpired: false, portalUrl: null, pendingCheckout: false, pendingCheckoutMode: null, pendingCheckoutStartedAt: null, checkoutAbandonReason: null,
};

const RETRY_MS = 1500;
type ProSnapshot = Omit<TeacherProState, 'loading' | 'refresh'>;
let lastKnown: { userId: string; state: ProSnapshot } | null = null;
// Every mounted reader, so one fresh answer (the poll after checkout) reaches them all: the
// plan gate opens the moment the trial is on, without a reload.
const readers = new Set<{ userId: () => string; apply: (state: ProSnapshot) => void }>();

function stateFrom(data: StatusBody): Omit<TeacherProState, 'loading' | 'refresh'> {
  const status = (data?.status as TeacherProStatus) || 'active';
  return {
    hasPro: data?.has_pro === true,
    planAccess: readTeacherPlanAccess(data?.plan_access),
    source: (data?.source as SubscriptionSource) || 'polar',
    status,
    periodEnd: (data?.current_period_end as string | null) ?? null,
    trialExpires: typeof data?.trial_expires === 'string' ? data.trial_expires : null,
    cancelAtPeriodEnd: data?.cancel_at_period_end === true,
    cancelReason: typeof data?.cancel_reason === 'string' ? data.cancel_reason : null,
    accessTrialExpires: typeof data?.access_trial_expires === 'string' ? data.access_trial_expires : null,
    accessTrialEnded: data?.has_pro === true ? false : data?.access_trial_ended === true,
    accessTrialWaiting: data?.has_pro === true ? false : data?.access_trial_waiting === true,
    trialUsed: data?.trial_used === true || status === 'trialing',
    ranClassGame: typeof data?.ran_class_game === 'boolean' ? data.ran_class_game : null,
    liveGamesUsedMonth: data?.has_pro !== true && typeof data?.live_games_used_month === 'number' ? data.live_games_used_month : null,
    known: true,
    grant: (data?.grant as TeacherProGrant | null) ?? null,
    grantExpired: data?.grant_expired === true,
    portalUrl: typeof data?.portal_url === 'string' ? data.portal_url : null,
    pendingCheckout: data?.has_pro === true ? false : data?.pending_checkout === true,
    pendingCheckoutMode:
      data?.has_pro === true || data?.pending_checkout !== true
        ? null
        : data?.pending_checkout_mode === 'trial' || data?.pending_checkout_mode === 'paid'
          ? data.pending_checkout_mode
          : null,
    pendingCheckoutStartedAt:
      data?.has_pro === true || data?.pending_checkout !== true
        ? null
        : typeof data?.pending_checkout_started_at === 'string'
          ? data.pending_checkout_started_at
          : null,
    checkoutAbandonReason:
      data?.has_pro === true || typeof data?.checkout_abandon_reason !== 'string'
        ? null
        : data.checkout_abandon_reason,
  };
}

/**
 * Whether the signed-in teacher has an active Teacher Pro subscription, and where it
 * came from.
 *
 * `has_pro` is computed server-side in lib/subscriptions.ts; this only carries the
 * answer to the components that gate on it. Callers render NEITHER the paid surface nor
 * the paywall while `loading`:
 *
 * - `hasPro` starts false, so a failure never gives the product away.
 * - A failed read (5xx, network) is retried once; if it still fails the last answer this
 *   tab saw for this same account is reused, else `loading` stays true. A paying teacher on flaky school wifi
 *   sees a neutral state, not "Upgrade". Only a signed-out answer resolves to free.
 */
export function useTeacherPro({ peek = false }: { peek?: boolean } = {}): TeacherProState {
  const [state, setState] = useState<Omit<TeacherProState, 'loading' | 'refresh'>>(FREE);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const userIdRef = useRef('');
  userIdRef.current = user?.id ?? '';
  const applyRef = useRef((next: ProSnapshot) => {
    setState(next);
    setLoading(false);
  });

  useEffect(() => {
    const reader = { userId: () => userIdRef.current, apply: applyRef.current };
    readers.add(reader);
    return () => { readers.delete(reader); };
  }, []);

  const load = useCallback(async (isCancelled: () => boolean, force = false) => {
    let read = await fetchStatus(force, peek);
    if (read.kind === 'failed') {
      await new Promise((resolve) => setTimeout(resolve, RETRY_MS));
      if (isCancelled()) return;
      read = await fetchStatus(true);
    }
    if (isCancelled()) return;
    if (read.kind === 'ok') {
      const next = stateFrom(read.body);
      lastKnown = userIdRef.current ? { userId: userIdRef.current, state: next } : null;
      setState(next);
      setLoading(false);
      if (force) {
        for (const reader of readers) {
          if (reader.apply !== applyRef.current && reader.userId() === userIdRef.current) reader.apply(next);
        }
      }
      return;
    }
    if (read.kind === 'signedOut') {
      lastKnown = null;
      setState(FREE);
      setLoading(false);
      return;
    }
    if (lastKnown && userIdRef.current && lastKnown.userId === userIdRef.current) {
      setState(lastKnown.state);
      setLoading(false);
    }
  }, [peek]);

  useEffect(() => {
    let cancelled = false;
    void load(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, [load]);

  const refresh = useCallback(() => load(() => false, true), [load]);

  return { ...state, loading, refresh };
}
