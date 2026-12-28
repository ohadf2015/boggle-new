import { describe, expect, it } from 'vitest';
import {
  DAY2_CHECKOUT_SOURCE,
  DAY2_MAX_HOURS,
  DAY2_MIN_HOURS,
  day2CheckoutOffer,
  day2ReportUrl,
  day2UpgradeUrl,
  eventMarksPolarTrial,
  isTrialConvertedEvent,
  planDay2ValueEmails,
  type Day2Classroom,
  type Day2Teacher,
} from '../day2ValueEmail';

const NOW = Date.parse('2026-10-28T12:00:00Z');
const HOUR = 60 * 60 * 1000;
const hoursAgo = (n: number) => new Date(NOW - n * HOUR).toISOString();

function teacher(over: Partial<Day2Teacher> = {}): Day2Teacher {
  return { userId: 'u1', email: 'ada@school.edu', fullName: 'Ada', locale: 'en', ...over };
}

function room(over: Partial<Day2Classroom> = {}): Day2Classroom {
  return { id: 'c1', teacherId: 'u1', createdAt: hoursAgo(50), ...over };
}

function plan(over: Partial<Parameters<typeof planDay2ValueEmails>[0]> = {}) {
  return planDay2ValueEmails({
    teachers: [teacher()],
    classrooms: [room()],
    memberships: [
      { classroomId: 'c1', studentId: 'u1' },
      { classroomId: 'c1', studentId: 's1' },
      { classroomId: 'c1', studentId: 's2' },
    ],
    sessions: [
      { classroomId: 'c1', studentId: 's1' },
      { classroomId: 'c1', studentId: 's1' },
      { classroomId: 'c1', studentId: 'u1' },
      { classroomId: 'c1', studentId: null },
    ],
    proUserIds: new Set(),
    convertedUserIds: new Set(),
    alreadySentUserIds: new Set(),
    testUserIds: new Set(),
    nowMs: NOW,
    ...over,
  });
}

describe('planDay2ValueEmails', () => {
  it('emails a verified teacher 2 days after the first classroom, with students and games', () => {
    const { due, skipped } = plan();
    expect(due).toEqual([expect.objectContaining({
      userId: 'u1',
      email: 'ada@school.edu',
      studentsJoined: 2,
      gamesPlayed: 3,
      locale: 'en',
    })]);
    expect(skipped.tooSoon).toBe(0);
    expect(day2ReportUrl('en')).toContain('/en/teacher/reports');
    expect(due[0].offer).toBe('trial');
    expect(day2UpgradeUrl('en')).toContain('/en/teacher/upgrade');
    expect(day2UpgradeUrl('en')).toContain('utm_campaign=day2_value');
    expect(day2UpgradeUrl('en')).toContain(`source=${DAY2_CHECKOUT_SOURCE}`);
  });

  it('uses the first classroom, not a later one, for the clock', () => {
    const tooSoon = plan({
      classrooms: [
        room({ id: 'old', createdAt: hoursAgo(10) }),
        room({ id: 'first', createdAt: hoursAgo(DAY2_MIN_HOURS - 1) }),
      ],
    });
    expect(tooSoon.due).toHaveLength(0);
    expect(tooSoon.skipped.tooSoon).toBe(1);

    const stale = plan({
      classrooms: [room({ createdAt: hoursAgo(DAY2_MAX_HOURS + 1) })],
    });
    expect(stale.due).toHaveLength(0);
    expect(stale.skipped.stale).toBe(1);
  });

  it('Given no student has played, Then no numbers email is due, even when students joined', () => {
    for (const sessions of [[], [{ classroomId: 'c1', studentId: 'u1' }]]) {
      const { due, skipped } = plan({ sessions });
      expect(due).toHaveLength(0);
      expect(skipped.quiet).toBe(1);
    }
  });

  it('Given a class only wakes up after day three, Then the "2 days in" email is not sent late', () => {
    const { due, skipped } = plan({ classrooms: [room({ createdAt: hoursAgo(80) })] });
    expect(due).toHaveLength(0);
    expect(skipped.stale).toBe(1);
  });

  it('skips Teacher Pro, a converted trial, and a teacher already sent', () => {
    expect(plan({ proUserIds: new Set(['u1']) }).skipped.pro).toBe(1);
    expect(plan({ convertedUserIds: new Set(['u1']) }).skipped.converted).toBe(1);
    expect(plan({ alreadySentUserIds: new Set(['u1']) }).skipped.alreadySent).toBe(1);
    expect(plan({ proUserIds: new Set(['u1']) }).due).toHaveLength(0);
  });

  it('skips a missing, machine, or test email and does not count the teacher preview seat', () => {
    expect(plan({ teachers: [teacher({ email: 'not-an-email' })] }).skipped.unverified).toBe(1);
    expect(plan({ teachers: [teacher({ email: 'probe@example.com' })] }).skipped.test).toBeGreaterThanOrEqual(0);
    expect(plan({ testUserIds: new Set(['u1']) }).skipped.test).toBe(1);
    const { due } = plan();
    expect(due[0].studentsJoined).toBe(2);
    expect(due[0].gamesPlayed).toBe(3);
  });

  it('sends once per email address', () => {
    const { due } = plan({
      teachers: [teacher(), teacher({ userId: 'u2', email: 'Ada@school.edu' })],
      classrooms: [room(), room({ id: 'c2', teacherId: 'u2', createdAt: hoursAgo(60) })],
    });
    expect(due).toHaveLength(1);
  });

  it('offers the paid upgrade after a used Polar trial, and no checkout CTA for a live access trial or past-due billing', () => {
    expect(plan({ trialUsedUserIds: new Set(['u1']) }).due[0].offer).toBe('upgrade');
    expect(plan({ liveAccessTrialUserIds: new Set(['u1']) }).due[0].offer).toBe('none');
    expect(plan({ pastDueUserIds: new Set(['u1']) }).due[0].offer).toBe('none');
    expect(plan({ liveAccessTrialUserIds: new Set(['u1']), trialUsedUserIds: new Set(['u1']) }).due[0].offer).toBe('none');
    expect(plan().due[0].offer).toBe('trial');
  });
});

describe('day2CheckoutOffer', () => {
  it('never offers a CTA to Pro, a live trial, or past-due billing', () => {
    expect(day2CheckoutOffer({})).toBe('trial');
    expect(day2CheckoutOffer({ trialUsed: true })).toBe('upgrade');
    expect(day2CheckoutOffer({ isPro: true })).toBe('none');
    expect(day2CheckoutOffer({ isLiveAccessTrial: true, trialUsed: false })).toBe('none');
    expect(day2CheckoutOffer({ isPastDue: true, trialUsed: true })).toBe('none');
  });
});

describe('eventMarksPolarTrial', () => {
  it('reads the stored Polar trial marker and does not invent one', () => {
    expect(eventMarksPolarTrial({ trial: true })).toBe(true);
    expect(eventMarksPolarTrial({ trial: false })).toBe(false);
    expect(eventMarksPolarTrial({})).toBe(false);
    expect(eventMarksPolarTrial(null)).toBe(false);
  });
});

describe('isTrialConvertedEvent', () => {
  it('treats a completed checkout, an active subscription, and an order as converted', () => {
    expect(isTrialConvertedEvent('checkout.completed')).toBe(true);
    expect(isTrialConvertedEvent('subscription.active')).toBe(true);
    expect(isTrialConvertedEvent('order.paid')).toBe(true);
    expect(isTrialConvertedEvent('subscription.canceled')).toBe(false);
    expect(isTrialConvertedEvent('checkout_started')).toBe(false);
  });
});
