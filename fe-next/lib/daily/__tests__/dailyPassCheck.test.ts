import { describe, it, expect, vi } from 'vitest';
import { rankDailyBoard, type MergeInput } from '../mergeDailyLeaderboard';
import { checkDailyPass, runDailyPassCheck, type DailyPassDeps } from '../dailyPassCheck';

const T = (hh: string) => `2026-12-03T${hh}:00.000Z`;
const board: MergeInput[] = [
  { mode: 'word-hunt', rows: [
    { player_id: 'dana', display_name: 'Dana', value: 300, completed_at: T('07:00') },
    { player_id: 'yoni', display_name: 'Yoni', value: 700, completed_at: T('06:00') },
    { player_id: 'avi', display_name: 'Avi', value: 650, completed_at: T('06:00') },
  ] },
  { mode: 'word-wheel', rows: [{ player_id: 'dana', display_name: 'Dana', value: 500, completed_at: T('09:00') }] },
];

function deps(over: Partial<DailyPassDeps> = {}): DailyPassDeps {
  return {
    board: vi.fn(async () => rankDailyBoard(board)),
    shielded: vi.fn(async () => []),
    claimSlot: vi.fn(async () => true),
    send: vi.fn(async () => {}),
    ...over,
  };
}
const args = { date: '2026-12-03', identity: 'u:dana', mode: 'word-wheel' as const };

describe('checkDailyPass', () => {
  it('tells the passed player who passed them and by how much', async () => {
    const d = deps();
    await checkDailyPass(d, args);
    expect(d.board).toHaveBeenCalledWith('2026-12-03');
    expect(d.send).toHaveBeenCalledWith('yoni', 'Dana', 100, '2026-12-03', 'dana');
    expect(d.send).toHaveBeenCalledWith('avi', 'Dana', 150, '2026-12-03', 'dana');
  });

  it('one recipient already told today does not stop the next one', async () => {
    const d = deps({ claimSlot: vi.fn(async (v: string) => v !== 'yoni') });
    await checkDailyPass(d, args);
    expect(d.send).toHaveBeenCalledTimes(1);
    expect(d.send).toHaveBeenCalledWith('avi', 'Dana', 150, '2026-12-03', 'dana');
  });

  it('sends nothing once the recipient already had one today', async () => {
    const d = deps({ claimSlot: vi.fn(async () => false) });
    await checkDailyPass(d, args);
    expect(d.claimSlot).toHaveBeenCalledWith('yoni', '2026-12-03');
    expect(d.claimSlot).toHaveBeenCalledWith('avi', '2026-12-03');
    expect(d.send).not.toHaveBeenCalled();
  });

  it('never involves shielded players (students, minors, blocks) on either side', async () => {
    const passerShielded = deps({ shielded: vi.fn(async () => ['dana']) });
    await checkDailyPass(passerShielded, args);
    expect(passerShielded.send).not.toHaveBeenCalled();
    expect(passerShielded.claimSlot).not.toHaveBeenCalled();
    const victimShielded = deps({ shielded: vi.fn(async (v: string) => (v === 'yoni' ? ['yoni'] : [])) });
    await checkDailyPass(victimShielded, args);
    expect(victimShielded.send).toHaveBeenCalledTimes(1);
    expect(victimShielded.claimSlot).not.toHaveBeenCalledWith('yoni', '2026-12-03');
  });

  it('a failed shield lookup sends nothing', async () => {
    const d = deps({ shielded: vi.fn(async () => { throw new Error('db down'); }) });
    await expect(checkDailyPass(d, args)).rejects.toThrow();
    expect(d.send).not.toHaveBeenCalled();
  });
});

describe('runDailyPassCheck (the submit path)', () => {
  it('never throws and gives up after its time cap', async () => {
    vi.useFakeTimers();
    const onError = vi.fn();
    const d = deps({ board: () => new Promise(() => {}) });
    const done = runDailyPassCheck(d, args, { timeoutMs: 50, onError });
    await vi.advanceTimersByTimeAsync(60);
    await expect(done).resolves.toBeUndefined();
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message: expect.stringContaining('timed out') }));
    vi.useRealTimers();
  });

  it('reports a failure instead of swallowing it', async () => {
    const onError = vi.fn();
    await runDailyPassCheck(deps({ board: async () => { throw new Error('boom'); } }), args, { onError });
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message: 'boom' }));
  });
});
