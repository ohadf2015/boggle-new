import { describe, expect, it } from 'vitest';
import { EMAIL_WINDOW, NUDGE_WINDOW, classSessions, repeatPeriodKey, repeatSlots, type RepeatRound } from '../repeatClass';

const H = 3_600_000;
const D = 24 * H;
const NOW = Date.parse('2026-12-11T10:00:00Z'); // Friday

function round(over: Partial<RepeatRound> & { at: number }): RepeatRound {
  return {
    classroom_id: over.classroom_id ?? 'c1',
    teacher_id: over.teacher_id ?? 't1',
    started_at: new Date(over.at).toISOString(),
    player_count: over.player_count ?? 12,
    game_mode: over.game_mode ?? 'classic',
  };
}

describe('classSessions', () => {
  it('Given rounds 20 minutes apart, When grouped, Then they are one lesson with the max players and last mode', () => {
    const s = classSessions([
      round({ at: NOW - 7 * D, player_count: 9 }),
      round({ at: NOW - 7 * D + 20 * 60_000, player_count: 14, game_mode: 'vocab-quiz' }),
    ]);
    expect(s).toHaveLength(1);
    expect(s[0]).toMatchObject({ rounds: 2, players: 14, gameMode: 'vocab-quiz', startMs: NOW - 7 * D });
  });

  it('Given a teacher rehearsing alone, When grouped, Then the solo rounds are not a lesson', () => {
    expect(classSessions([round({ at: NOW - 7 * D, player_count: 1 })])).toEqual([]);
  });
});

describe('repeatSlots (email window)', () => {
  it('Given a lesson exactly a week ago at 10:50, When the cron runs at 10:00, Then the class is due at 10:50', () => {
    const slots = repeatSlots([round({ at: NOW - 7 * D + 50 * 60_000 })], NOW, EMAIL_WINDOW);
    expect(slots).toHaveLength(1);
    expect(slots[0]).toMatchObject({ classroomId: 'c1', weeksAgo: 1, nextMs: NOW + 50 * 60_000, players: 12, rounds: 1 });
  });

  it('Given last week\'s lesson is 20 minutes away, When the cron runs, Then it is too late to remind', () => {
    expect(repeatSlots([round({ at: NOW - 7 * D + 20 * 60_000 })], NOW, EMAIL_WINDOW)).toEqual([]);
  });

  it('Given the class already played this morning, When the slot comes, Then no reminder', () => {
    const rounds = [round({ at: NOW - 7 * D + 50 * 60_000 }), round({ at: NOW - 2 * H })];
    expect(repeatSlots(rounds, NOW, EMAIL_WINDOW)).toEqual([]);
  });

  it('Given the teacher skipped last week, When the two-weeks-ago slot comes, Then it reminds once more', () => {
    const slots = repeatSlots([round({ at: NOW - 14 * D + 45 * 60_000 })], NOW, EMAIL_WINDOW);
    expect(slots).toHaveLength(1);
    expect(slots[0].weeksAgo).toBe(2);
  });

  it('Given three missed weeks, When the slot comes, Then the reminders have stopped', () => {
    expect(repeatSlots([round({ at: NOW - 21 * D + 45 * 60_000 })], NOW, EMAIL_WINDOW)).toEqual([]);
  });

  it('Given a two-weeks-ago lesson the teacher repeated last week, When the slot comes, Then only last week\'s counts', () => {
    const rounds = [round({ at: NOW - 14 * D + 45 * 60_000, player_count: 5 }), round({ at: NOW - 7 * D + 50 * 60_000, player_count: 20 })];
    const slots = repeatSlots(rounds, NOW, EMAIL_WINDOW);
    expect(slots).toHaveLength(1);
    expect(slots[0]).toMatchObject({ weeksAgo: 1, players: 20 });
  });

  it('Given two classes due, When sorted, Then the soonest comes first', () => {
    const rounds = [round({ classroom_id: 'b', at: NOW - 7 * D + 70 * 60_000 }), round({ classroom_id: 'a', at: NOW - 7 * D + 40 * 60_000 })];
    expect(repeatSlots(rounds, NOW, EMAIL_WINDOW).map((s) => s.classroomId)).toEqual(['a', 'b']);
  });
});

describe('repeatSlots (home nudge window)', () => {
  it('Given class started 30 minutes ago last week, When the teacher opens Home now, Then the nudge still shows', () => {
    expect(repeatSlots([round({ at: NOW - 7 * D - 30 * 60_000 })], NOW, NUDGE_WINDOW)).toHaveLength(1);
  });
});

describe('repeatPeriodKey', () => {
  it('keys one reminder per class per UTC day', () => {
    expect(repeatPeriodKey({ classroomId: 'c1', nextMs: NOW })).toBe('c1:2026-12-11');
  });
});
