import { describe, it, expect } from 'vitest';
import { teacherWeeklyProgressDigest } from '../teacherWeeklyProgressDigest';
import { buildWeeklyTeacherDigest } from '@/lib/education/weeklyTeacherDigest';

const NOW = Date.parse('2026-09-23T12:00:00.000Z');

const digest = buildWeeklyTeacherDigest({
  teacherId: 't1',
  email: 'ada@school.edu',
  fullName: 'Ada Lovelace',
  locale: 'en',
  hasPro: false,
  now: NOW,
  classrooms: [
    {
      classroomId: 'c1',
      classroomName: 'Year 7',
      roster: [
        { studentId: 's1', name: 'Sam' },
        { studentId: 's2', name: 'Pat' },
      ],
      sessions: [
        {
          studentId: 's1',
          completedAt: new Date(NOW - 86400000).toISOString(),
          foundCount: 8,
          missedCount: 2,
        },
      ],
    },
  ],
});

describe('teacherWeeklyProgressDigest', () => {
  it('links the Polar upgrade CTA at /en/teacher/upgrade', () => {
    const { subject, html } = teacherWeeklyProgressDigest(digest);
    expect(subject).toContain('class this week');
    expect(html).toContain('https://www.lexiclash.live/en/teacher/upgrade');
    expect(html).toContain('Start Teacher Pro');
    expect(html).toContain('Year 7');
    expect(html).toContain('50%');
    expect(html).toContain('80%');
    expect(html).toContain('Avg score');
    expect(html).toContain('Inactive 7d');
    expect(html).toContain('Student movement');
    expect(html).toContain('Sam');
    expect(html).toContain('Pat');
  });

  it('omits the Polar CTA for a Pro teacher', () => {
    const { html } = teacherWeeklyProgressDigest({ ...digest, hasPro: true });
    expect(html).not.toContain('/teacher/upgrade');
    expect(html).toContain('https://www.lexiclash.live/en/teacher');
  });

  it('renders Hebrew RTL', () => {
    const { html, subject } = teacherWeeklyProgressDigest({ ...digest, locale: 'he', fullName: 'מורה' });
    expect(html).toContain('dir="rtl"');
    expect(subject).toContain('הכיתה');
  });

  it('escapes a hostile classroom name', () => {
    const hostile = teacherWeeklyProgressDigest(
      buildWeeklyTeacherDigest({
        ...digest,
        classrooms: [
          {
            classroomId: 'c1',
            classroomName: '<script>alert(1)</script>',
            roster: [{ studentId: 's1', name: 'Sam' }],
            sessions: [],
          },
        ],
      }),
    );
    expect(hostile.html).not.toContain('<script>');
    expect(hostile.html).toContain('&lt;script&gt;');
  });

  it('adds a reactivation line when the Polar trial expired', () => {
    const { html } = teacherWeeklyProgressDigest({
      ...digest,
      polarTrialExpired: true,
      polarTrialExpiredLineKey: 'teacher.digest.polarTrialExpiredLine',
    });
    expect(html).toContain('Your Teacher Pro trial ended');
    expect(html).toContain('Reactivate Teacher Pro');
    expect(html).toContain('https://www.lexiclash.live/en/teacher/upgrade');
    expect(html).not.toContain('trial=true');
  });

  it('does not add the expired line for a Pro teacher', () => {
    const { html } = teacherWeeklyProgressDigest({
      ...digest,
      hasPro: true,
      polarTrialExpired: false,
      polarTrialExpiredLineKey: null,
      polarTrialActive: false,
      polarTrialDaysLeft: null,
      polarTrialActiveLineKey: null,
    });
    expect(html).not.toContain('trial ended');
    expect(html).not.toContain('/teacher/upgrade');
  });

  it('appends the day-7 Teacher Pro CTA on mid-trial', () => {
    const { html } = teacherWeeklyProgressDigest({
      ...digest,
      hasPro: true,
      polarTrialExpired: false,
      polarTrialExpiredLineKey: null,
      polarTrialActive: true,
      polarTrialDaysLeft: 7,
      polarTrialActiveLineKey: 'teacher.digest.polarTrialActiveLine',
      polarTrialDay7: true,
    });
    expect(html).toContain('Last day of your Teacher Pro trial');
    expect(html).toContain('Upgrade to Teacher Pro');
    expect(html).toContain('https://www.lexiclash.live/en/teacher/upgrade');
    expect(html).toContain('Games');
    expect(html).toContain('vs last week');
  });

  it('appends a Keep-Pro nudge for a teacher still on the Polar trial', () => {
    const { html } = teacherWeeklyProgressDigest({
      ...digest,
      hasPro: true,
      polarTrialExpired: false,
      polarTrialExpiredLineKey: null,
      polarTrialActive: true,
      polarTrialDaysLeft: 6,
      polarTrialActiveLineKey: 'teacher.digest.polarTrialActiveLine',
    });
    expect(html).toContain('6 days left in your Teacher Pro trial');
    expect(html).toContain('Keep Pro for $9/mo');
    expect(html).toContain('https://www.lexiclash.live/en/teacher/upgrade');
  });

  it.each(['en', 'he'] as const)('%s: neo layout with mascot art, class stats and a hard-shadow button', (locale) => {
    const { html } = teacherWeeklyProgressDigest({ ...digest, locale });
    expect(html).toMatch(/\/email\/art\/[a-z-]+\.png/);
    expect(html).toMatch(/border-(right|left)-width:6px/);
    expect(html).toContain('1/2');
    expect(html).not.toMatch(/undefined|\[object|NaN/);
    expect(html).not.toContain(' — ');
  });

  it('a Pro teacher gets the dashboard as the button', () => {
    const { html } = teacherWeeklyProgressDigest({ ...digest, hasPro: true });
    const dash = html.indexOf('https://www.lexiclash.live/en/teacher?');
    expect(html.slice(html.lastIndexOf('<td', dash), dash)).toMatch(/border-(right|left)-width:6px/);
  });
});
