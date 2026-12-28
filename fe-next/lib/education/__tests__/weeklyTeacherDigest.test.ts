import { describe, it, expect } from 'vitest';
import {
  assembleWeeklyDigests,
  buildWeeklyTeacherDigest,
  isoWeekKey,
  shouldSendWeeklyDigest,
} from '../weeklyTeacherDigest';

const NOW = Date.parse('2026-09-23T12:00:00.000Z');

describe('isoWeekKey', () => {
  it('returns the ISO week for a Wednesday', () => {
    expect(isoWeekKey(NOW)).toBe('2026-W39');
  });
});

describe('buildWeeklyTeacherDigest', () => {
  it('folds each classroom into 7d completion/accuracy', () => {
    const digest = buildWeeklyTeacherDigest({
      teacherId: 't1',
      email: 'ada@school.edu',
      fullName: 'Ada',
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
    expect(digest.classrooms).toHaveLength(1);
    expect(digest.classrooms[0].progress.completionPct).toBe(50);
    expect(digest.classrooms[0].progress.accuracyPct).toBe(80);
    expect(digest.polarTrialExpiredLineKey).toBeNull();
    expect(digest.polarTrialActive).toBe(false);
    expect(shouldSendWeeklyDigest(digest)).toBe(true);
  });

  it('adds the Polar trial-expired key only for a free teacher whose trial ended', () => {
    const expired = buildWeeklyTeacherDigest({
      teacherId: 't1',
      email: 'ada@school.edu',
      fullName: 'Ada',
      locale: 'en',
      hasPro: false,
      polarTrialExpired: true,
      classrooms: [
        {
          classroomId: 'c1',
          classroomName: 'Year 7',
          roster: [{ studentId: 's1', name: 'Sam' }],
          sessions: [],
        },
      ],
    });
    expect(expired.polarTrialExpired).toBe(true);
    expect(expired.polarTrialExpiredLineKey).toBe('teacher.digest.polarTrialExpiredLine');
    const converted = buildWeeklyTeacherDigest({
      teacherId: 't1',
      email: 'ada@school.edu',
      fullName: 'Ada',
      locale: 'en',
      hasPro: true,
      polarTrialExpired: true,
      classrooms: expired.classrooms.map((c) => ({
        classroomId: c.classroomId,
        classroomName: c.classroomName,
        roster: [{ studentId: 's1', name: 'Sam' }],
        sessions: [],
      })),
    });
    expect(converted.polarTrialExpiredLineKey).toBeNull();
  });

  it('adds the Polar trial-active key for a Pro teacher still on trial', () => {
    const trialing = buildWeeklyTeacherDigest({
      teacherId: 't1',
      email: 'ada@school.edu',
      fullName: 'Ada',
      locale: 'en',
      hasPro: true,
      polarTrialDaysLeft: 6,
      classrooms: [
        {
          classroomId: 'c1',
          classroomName: 'Year 7',
          roster: [{ studentId: 's1', name: 'Sam' }],
          sessions: [],
        },
      ],
    });
    expect(trialing.polarTrialActive).toBe(true);
    expect(trialing.polarTrialDaysLeft).toBe(6);
    expect(trialing.polarTrialActiveLineKey).toBe('teacher.digest.polarTrialActiveLine');
    expect(trialing.polarTrialExpiredLineKey).toBeNull();
    expect(trialing.polarTrialDay7).toBe(false);
  });

  it('flags Polar trial day 7 when 1 day remains', () => {
    const day7 = buildWeeklyTeacherDigest({
      teacherId: 't1',
      email: 'ada@school.edu',
      fullName: 'Ada',
      locale: 'en',
      hasPro: true,
      polarTrialDaysLeft: 1,
      classrooms: [
        {
          classroomId: 'c1',
          classroomName: 'Year 7',
          roster: [{ studentId: 's1', name: 'Sam' }],
          sessions: [],
        },
      ],
    });
    expect(day7.polarTrialDay7).toBe(true);
    expect(day7.classrooms[0].metrics.thisWeek.gamesCompleted).toBe(0);
  });

  it('does not send when the teacher has no classrooms', () => {
    const digest = buildWeeklyTeacherDigest({
      teacherId: 't1',
      email: 'ada@school.edu',
      fullName: 'Ada',
      locale: 'en',
      hasPro: false,
      classrooms: [],
    });
    expect(shouldSendWeeklyDigest(digest)).toBe(false);
  });
});

describe('assembleWeeklyDigests', () => {
  it('dedupes teachers by email and skips empty classrooms', () => {
    const now = Date.parse('2026-09-23T12:00:00.000Z');
    const digests = assembleWeeklyDigests({
      now,
      teachers: [
        { userId: 't1', email: 'Ada@school.edu', fullName: 'Ada', locale: 'en' },
        { userId: 't1b', email: 'ada@school.edu', fullName: 'Ada 2', locale: 'en' },
        { userId: 't2', email: 'bob@school.edu', fullName: 'Bob', locale: 'en' },
      ],
      classrooms: [{ id: 'c1', name: 'Year 7', teacherId: 't1' }],
      memberships: [{ classroomId: 'c1', studentId: 's1' }],
      sessions: [
        {
          classroomId: 'c1',
          studentId: 's1',
          completedAt: new Date(now - 86400000).toISOString(),
          foundCount: 1,
          missedCount: 0,
        },
      ],
      proUserIds: new Set(['t1']),
    });
    expect(digests).toHaveLength(1);
    expect(digests[0].email).toBe('Ada@school.edu');
    expect(digests[0].hasPro).toBe(true);
    expect(digests[0].classrooms[0].progress.activeCount).toBe(1);
  });

  describe('quiet classes', () => {
    const now = Date.parse('2026-09-23T12:00:00.000Z');
    const daysAgo = (n: number) => new Date(now - n * 86400000).toISOString();
    const session = (classroomId: string, completedAt: string) =>
      ({ classroomId, studentId: 's1', completedAt, foundCount: 1, missedCount: 0 });
    const assemble = (over: Partial<Parameters<typeof assembleWeeklyDigests>[0]> = {}) =>
      assembleWeeklyDigests({
        now,
        teachers: [{ userId: 't1', email: 'ada@school.edu', fullName: 'Ada', locale: 'en' }],
        classrooms: [
          { id: 'c1', name: 'Year 7', teacherId: 't1' },
          { id: 'c2', name: 'Year 8', teacherId: 't1' },
        ],
        memberships: [{ classroomId: 'c1', studentId: 's1' }, { classroomId: 'c2', studentId: 's1' }],
        sessions: [],
        proUserIds: new Set(),
        ...over,
      });

    it('Given no student played or finished an assignment in 7 days, Then the teacher gets no digest', () => {
      expect(assemble()).toEqual([]);
      expect(assemble({ sessions: [session('c1', daysAgo(8))] })).toEqual([]);
    });

    it('Given a quiet class next to an active one, Then the digest shows only the active one', () => {
      const [digest] = assemble({ sessions: [session('c2', daysAgo(6)), session('c1', daysAgo(9))] });
      expect(digest.classrooms.map((c) => c.classroomId)).toEqual(['c2']);
    });

    it('Given only an assignment was finished this week, Then the class counts as active', () => {
      const [digest] = assemble({ assignmentCompletions: [{ classroomId: 'c1', completedAt: daysAgo(2) }] });
      expect(digest.classrooms.map((c) => c.classroomId)).toEqual(['c1']);
    });

    it('Given a Pro or trialing teacher with quiet classes, Then they get no digest either', () => {
      expect(assemble({ proUserIds: new Set(['t1']), trialingDaysByUser: new Map([['t1', 1]]) })).toEqual([]);
    });
  });
});
