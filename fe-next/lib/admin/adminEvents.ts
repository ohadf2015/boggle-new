/**
 * What an admin hears about, and how it reads. Each builder turns one event into a
 * notice; call sites stay one-liners and the wording is testable. `high` means worth a
 * phone ping (revenue, big leads); everything else is bell-only.
 */

import type { SchoolLeadPayload } from '@/lib/education/schoolLead';

export type AdminSeverity = 'normal' | 'high';

export interface AdminNotice {
  kind: string;
  severity: AdminSeverity;
  title: string;
  body?: string;
  /** Admin route, without the locale prefix. */
  link?: string;
  /** Same key twice stores one row: a replayed webhook must not notify twice. */
  dedupeKey?: string;
}

const join = (parts: Array<string | undefined | null | false>) => parts.filter(Boolean).join(' · ');

export function teacherRequestNotice(p: {
  full_name: string;
  role: string;
  school_or_org?: string | null;
  country?: string | null;
  autoApproved: boolean;
}): AdminNotice {
  return {
    kind: 'teacher_request',
    severity: 'normal',
    title: `${p.autoApproved ? 'New teacher joined' : 'Teacher request waiting'}: ${p.full_name}`,
    body: join([p.role, p.school_or_org, p.country, p.autoApproved && 'trial started']),
    link: '/admin/teacher-access',
  };
}

const BIG_SCHOOLS: ReadonlySet<string> = new Set(['500_2000', 'gte_2000']);

export function schoolLeadNotice(lead: Pick<SchoolLeadPayload, 'full_name' | 'school_or_district' | 'student_count' | 'interests' | 'role'>): AdminNotice {
  const big = BIG_SCHOOLS.has(lead.student_count) || lead.interests.includes('pricing_info');
  return {
    kind: 'school_lead',
    severity: big ? 'high' : 'normal',
    title: `School lead: ${lead.school_or_district}`,
    body: join([lead.full_name, lead.role, `${lead.student_count} students`, lead.interests.length > 0 && lead.interests.join(', ')]),
    link: '/admin/school-leads',
  };
}

const PRO: Record<'trial' | 'paid' | 'ended', { kind: string; severity: AdminSeverity; title: string }> = {
  trial: { kind: 'pro_trial', severity: 'normal', title: 'Pro trial started' },
  paid: { kind: 'pro_paid', severity: 'high', title: 'New paying Pro customer' },
  ended: { kind: 'pro_ended', severity: 'normal', title: 'Pro subscription ended' },
};

export function proNotice(p: { event: 'trial' | 'paid' | 'ended'; email?: string | null; subscriptionId?: string | null }): AdminNotice {
  return {
    ...PRO[p.event],
    body: p.email || undefined,
    link: '/admin/teacher-pro',
    dedupeKey: p.subscriptionId ? `pro:${p.event}:${p.subscriptionId}` : undefined,
  };
}

export function yearNotice(p: { event: 'paid' | 'conflict'; orderId: string; email?: string | null; paidBySchool?: boolean }): AdminNotice {
  return p.event === 'paid'
    ? {
        ...PRO.paid,
        title: p.paidBySchool ? 'Teacher Pro year paid for a teacher' : 'Teacher Pro year paid',
        body: p.email || undefined,
        link: '/admin/teacher-pro',
        dedupeKey: `pro:year:${p.orderId}`,
      }
    : {
        kind: 'pro_unmapped',
        severity: 'high',
        title: 'Teacher Pro year paid but not applied',
        body: join([p.email, `order ${p.orderId}`, 'the teacher already has a monthly subscription: refund it, or end the monthly plan and resend the event from Polar']),
        link: '/admin/teacher-pro',
        dedupeKey: `pro:year-conflict:${p.orderId}`,
      };
}

export function unmappedProNotice(p: { eventType: string; email?: string | null; subscriptionId?: string | null }): AdminNotice {
  return {
    kind: 'pro_unmapped',
    severity: 'high',
    title: 'Polar Pro payment with no LexiClash account attached',
    body: join([p.email, p.eventType, 'grant Pro by hand or link the customer']),
    link: '/admin/teacher-pro',
    dedupeKey: p.subscriptionId ? `pro:unmapped:${p.subscriptionId}` : undefined,
  };
}

export function refundNotice(p: { full: boolean; revoked?: boolean; email?: string | null; orderId: string; amountCents?: number | null }): AdminNotice {
  const amount = typeof p.amountCents === 'number' ? `$${(p.amountCents / 100).toFixed(2)} refunded` : null;
  const title = !p.full
    ? 'Pro order partially refunded: Pro kept'
    : p.revoked
      ? 'Pro order fully refunded: Pro ended and subscription revoked'
      : 'Pro order fully refunded: renewal was not stopped';
  return {
    kind: 'pro_refund',
    severity: 'high',
    title,
    body: join([p.email, amount]),
    link: '/admin/teacher-pro',
    dedupeKey: `pro:refund:${p.orderId}`,
  };
}

export function refundRevokeFailedNotice(p: { email?: string | null; subscriptionId: string }): AdminNotice {
  return {
    kind: 'pro_refund_revoke_failed',
    severity: 'high',
    title: 'Refunded Pro subscription could not be revoked in Polar',
    body: join([p.email, 'revoke it in Polar or it renews and charges again']),
    link: '/admin/teacher-pro',
    dedupeKey: `pro:refund-revoke:${p.subscriptionId}`,
  };
}

/** No address in these two: the person asked to be deleted. */
export function planNotEndedNotice(p: { userId: string }): AdminNotice {
  return {
    kind: 'pro_plan_end_failed',
    severity: 'high',
    title: 'Account deletion is waiting: the plan could not be ended in Polar',
    body: join([`user ${p.userId}`, 'nothing was deleted', 'check Polar and the access token, then the customer can delete again']),
    link: '/admin/teacher-pro',
    dedupeKey: `pro:plan-end-failed:${p.userId}`,
  };
}

export function planWithoutAccountNotice(p: { subscriptionId: string }): AdminNotice {
  return {
    kind: 'pro_plan_without_account',
    severity: 'high',
    title: 'Polar reports a live plan or payment for a deleted account',
    body: join([p.subscriptionId, 'end it in Polar and refund a charge made after the deletion']),
    link: '/admin/teacher-pro',
    dedupeKey: `pro:no-account:${p.subscriptionId}`,
  };
}

export function retentionRequestNotice(p: {
  offer: 'pause' | 'discount';
  status: string;
  email?: string | null;
  subscriptionId: string;
}): AdminNotice {
  return {
    kind: 'pro_retention_request',
    severity: 'high',
    title: p.offer === 'discount' ? 'Pro teacher asked for 50% off instead of cancelling' : 'Pro teacher asked to pause instead of cancelling',
    body: join([p.email, p.status, 'apply it in Polar']),
    link: '/admin/teacher-pro',
    dedupeKey: `pro:retention:${p.offer}:${p.subscriptionId}`,
  };
}

/** What a teacher wrote in the trial page's feedback box. */
export function trialFeedbackNotice(p: { text: string; email?: string | null; cancelled: boolean; userId: string }): AdminNotice {
  return {
    kind: 'pro_trial_feedback',
    severity: 'high',
    title: p.cancelled ? 'A teacher cancelled the trial and left feedback' : 'A teacher on the trial left feedback',
    body: join([p.email, p.text]),
    link: '/admin/teacher-pro',
    dedupeKey: `pro:trial-feedback:${p.userId}:${new Date().toISOString().slice(0, 16)}`,
  };
}

export interface DayCounts {
  games: number;
  signups: number;
  teachers: number;
}

const trend = (n: number, prev: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}, ${n === prev ? 'same as the day before' : `${n > prev ? 'up' : 'down'} from ${prev}`}`;

/** Yesterday against the day before; `day` is the UTC date summarised. */
export function dailySummaryNotice(p: { day: string; current: DayCounts; previous: DayCounts }): AdminNotice {
  const { current: c, previous: v } = p;
  return {
    kind: 'daily_summary',
    severity: 'normal',
    title: `Yesterday: ${trend(c.games, v.games, 'game', 'games')}`,
    body: join([trend(c.signups, v.signups, 'signup', 'signups'), trend(c.teachers, v.teachers, 'teacher signup', 'teacher signups')]),
    link: '/admin',
    dedupeKey: `daily-summary:${p.day}`,
  };
}
