import { describe, it, expect } from 'vitest';
import { rankDailyBoard, viewDailyBoard, type MergeInput } from '../mergeDailyLeaderboard';
import { dailyRivalsFor, justPassed } from '../dailyRivals';

const row = (id: string, name: string | null, value: number, at: string) => ({
  player_id: id, display_name: name, value, completed_at: at,
});
const T = (hh: string) => `2026-12-03T${hh}:00.000Z`;

describe('dailyRivalsFor', () => {
  it('names who passed you after your finish and by how much', () => {
    const inputs: MergeInput[] = [
      { mode: 'word-hunt', rows: [row('me', 'Ohad', 500, T('08:00')), row('dana', 'Dana', 300, T('07:00')), row('yoni', 'Yoni', 900, T('06:00'))] },
      { mode: 'word-wheel', rows: [row('dana', 'Dana', 400, T('09:00'))] },
    ];
    const r = dailyRivalsFor(rankDailyBoard(inputs), 'u:me');
    expect(r.passedBy.map((p) => [p.name, p.gap])).toEqual([['Dana', 200]]);
    expect(r.you).toEqual({ rank: 3, total: 500 });
  });

  it('does not count someone who was already ahead when you finished', () => {
    const inputs: MergeInput[] = [
      { mode: 'word-hunt', rows: [row('me', 'Ohad', 500, T('08:00')), row('yoni', 'Yoni', 900, T('06:00'))] },
      { mode: 'word-wheel', rows: [row('yoni', 'Yoni', 100, T('09:00'))] },
    ];
    expect(dailyRivalsFor(rankDailyBoard(inputs), 'u:me').passedBy).toEqual([]);
  });

  it('closest is the next visible row above, with the gap', () => {
    const inputs: MergeInput[] = [
      { mode: 'word-hunt', rows: [row('me', 'Ohad', 500, T('08:00')), row('a', 'Dana', 700, T('06:00')), row('b', 'Yoni', 900, T('06:00'))] },
    ];
    const r = dailyRivalsFor(rankDailyBoard(inputs), 'u:me');
    expect(r.closest).toMatchObject({ name: 'Dana', gap: 200, above: true, tied: false });
  });

  it('first place gets the chaser below as the closest rival', () => {
    const inputs: MergeInput[] = [
      { mode: 'word-hunt', rows: [row('me', 'Ohad', 900, T('08:00')), row('a', 'Dana', 700, T('06:00'))] },
    ];
    expect(dailyRivalsFor(rankDailyBoard(inputs), 'u:me').closest).toMatchObject({ name: 'Dana', gap: 200, above: false });
  });

  it('a tie on points says tied, not a 0-point gap to chase', () => {
    const inputs: MergeInput[] = [
      { mode: 'word-hunt', rows: [row('a', 'Dana', 500, T('06:00')), row('me', 'Ohad', 500, T('08:00'))] },
    ];
    expect(dailyRivalsFor(rankDailyBoard(inputs), 'u:me').closest).toMatchObject({ name: 'Dana', gap: 0, tied: true });
  });

  it('skips rows without a public name and never returns ids', () => {
    const inputs: MergeInput[] = [
      { mode: 'word-hunt', rows: [row('me', 'Ohad', 500, T('08:00')), row('hidden', null, 900, T('09:00'))] },
    ];
    const r = dailyRivalsFor(rankDailyBoard(inputs), 'u:me');
    expect(r.closest).toBeNull();
    expect(r.passedBy).toEqual([]);
    expect(JSON.stringify(r)).not.toMatch(/hidden|u:/);
  });

  it('relay-id names never show, like on the leaderboards', () => {
    const inputs: MergeInput[] = [
      { mode: 'word-hunt', rows: [row('me', 'Ohad', 500, T('08:00')), row('relay', '9f8e7d6c5b4a3f2e', 900, T('09:00'))] },
    ];
    const ranked = rankDailyBoard(inputs);
    expect(dailyRivalsFor(ranked, 'u:me')).toMatchObject({ closest: null, passedBy: [] });
    expect(justPassed(ranked, 'u:relay', 'word-hunt')).toEqual([]);
  });

  it('caps one result at three people told', () => {
    const rows = [row('p', 'Dana', 1000, T('09:00')), ...['a', 'b', 'c', 'd'].map((id, i) => row(id, `N${id}`, 500 - i, T('06:00')))];
    expect(justPassed(rankDailyBoard([{ mode: 'word-hunt', rows }]), 'u:p', 'word-hunt').map((h) => h.victim)).toEqual(['a', 'b', 'c']);
  });

  it('alone or absent: nothing invented', () => {
    const alone = rankDailyBoard([{ mode: 'word-hunt', rows: [row('me', 'Ohad', 500, T('08:00'))] }]);
    expect(dailyRivalsFor(alone, 'u:me')).toMatchObject({ closest: null, passedBy: [], you: { rank: 1 } });
    expect(dailyRivalsFor(alone, 'g:nobody')).toMatchObject({ closest: null, passedBy: [], you: null });
    expect(dailyRivalsFor(alone, null).you).toBeNull();
  });

  it('the view never carries per-mode times', () => {
    const ranked = rankDailyBoard([{ mode: 'word-hunt', rows: [row('me', 'Ohad', 500, T('08:00'))] }]);
    expect(JSON.stringify(viewDailyBoard(ranked))).not.toContain('modeAt');
  });
});

describe('justPassed', () => {
  it('lists the signed-in players this result just moved ahead of, highest first', () => {
    const ranked = rankDailyBoard([
      { mode: 'word-hunt', rows: [row('dana', 'Dana', 300, T('07:00')), row('yoni', 'Yoni', 700, T('06:00')), row('avi', 'Avi', 650, T('06:00'))] },
      { mode: 'word-wheel', rows: [row('dana', 'Dana', 500, T('09:00'))] },
    ]);
    expect(justPassed(ranked, 'u:dana', 'word-wheel')).toEqual([
      { victim: 'yoni', passerName: 'Dana', gap: 100 },
      { victim: 'avi', passerName: 'Dana', gap: 150 },
    ]);
  });

  it('nobody passed when the result does not change who is ahead', () => {
    const ranked = rankDailyBoard([
      { mode: 'word-hunt', rows: [row('dana', 'Dana', 300, T('07:00')), row('yoni', 'Yoni', 900, T('06:00'))] },
      { mode: 'word-wheel', rows: [row('dana', 'Dana', 100, T('09:00'))] },
    ]);
    expect(justPassed(ranked, 'u:dana', 'word-wheel')).toEqual([]);
  });

  it('guests are never notified and unnamed passers never named', () => {
    const guestVictim = rankDailyBoard([
      { mode: 'word-hunt', rows: [row('dana', 'Dana', 900, T('09:00')), { guest_fingerprint: 'fp1', display_name: 'Guest', value: 500, completed_at: T('06:00') }] },
    ]);
    expect(justPassed(guestVictim, 'u:dana', 'word-hunt')).toEqual([]);
    const unnamed = rankDailyBoard([
      { mode: 'word-hunt', rows: [row('x', null, 900, T('09:00')), row('yoni', 'Yoni', 500, T('06:00'))] },
    ]);
    expect(justPassed(unnamed, 'u:x', 'word-hunt')).toEqual([]);
  });
});
