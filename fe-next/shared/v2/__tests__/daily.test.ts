import { describe, expect, it, vi } from 'vitest';
import { MemoryBoard, seeded, type DailyBoard, type DailyOwner } from '../daily';
import { WAVES } from '../blast/run';
import en from '../globe/data/en.json';
import { Hub, type HubDeps } from '../hub';
import { MemoryTally } from '../rarest/crowd';
import rarest from '../rarest/data/en.json';
import type { DailyGame, RoomView } from '../types';
import type { ClueData } from '../rarest/types';

const DAY = Date.UTC(2026, 11, 24, 10);
const soon = () => new Promise((r) => setTimeout(r, 0));
const words = { source: '', words: en.words };
const clues = (rarest as unknown as { clues: ClueData[] }).clues;

function server(board: DailyBoard = new MemoryBoard(), over: Partial<HubDeps> = {}) {
  let now = DAY;
  const hub = new Hub({ clues: { en: clues, he: [] }, globe: { en: words, he: words }, tally: new MemoryTally(), isWord: () => true, rng: Math.random, now: () => now, daily: board, ...over });
  const wait = (ms: number) => { for (let t = 0; t < ms; t += 100) { now += 100; hub.tick(); } };
  const join = async (key: string, daily: DailyGame = 'run', code?: string) => {
    let view = null as RoomView | null;
    const line = hub.connect(key, { view: (v) => { view = v; }, fx: () => {}, moved: () => {} });
    const reply = line.hello({ code, daily, name: key, look: { color: 0, hat: 0 }, lang: 'en' });
    if (reply.ok) view = reply.view;
    await soon();
    hub.tick();
    return { ...line, reply, get view() { return view!; }, start: () => { const r = line.act({ t: 'ready', on: true }); wait(6000); return r; } };
  };
  /** One word off the tower, found by its hint. */
  const pop = (p: { view: RoomView; act: (a: { t: 'pop'; ids: number[] }) => unknown }) => {
    wait(1600);
    return p.act({ t: 'pop', ids: p.view.blast!.hint! });
  };
  return { hub, now: () => now, wait, join, pop, skip: (ms: number) => { now += ms; hub.tick(); } };
}

describe('the daily game', () => {
  it('starts everybody on the same tower, another one tomorrow', async () => {
    const s = server();
    const [a, b] = [await s.join('aaaa'), await s.join('bbbb')];
    expect(a.view.code).not.toBe(b.view.code);
    expect(a.view.seats).toHaveLength(1);
    a.start(); b.start();
    expect(a.view.blast!.letters).toBe(b.view.blast!.letters);
    s.skip(86_400_000);
    const c = await s.join('cccc');
    c.start();
    expect(c.view.blast!.letters).not.toBe(a.view.blast!.letters);
  });

  it('is a shorter run than the one among friends, and ends with a boss', async () => {
    const s = server();
    const a = await s.join('aaaa');
    a.start();
    expect(a.view.blast!.run).toMatchObject({ wave: 1, waves: 6, stars: [] });
    expect(WAVES[5].kind).toBe('boss');
  });

  it('remembers how far they got and with how many stars', async () => {
    const board = new MemoryBoard();
    const s = server(board);
    const a = await s.join('aaaa');
    a.start();
    for (let i = 0; i < 40 && !a.view.blast!.run!.offer; i++) { s.wait(10_000); s.pop(a); }
    a.act({ t: 'charm', i: 0 });
    const { stars } = a.view.blast!.run!;
    expect(stars).toHaveLength(1);
    a.leave();
    await soon();
    const again = await s.join('aaaa');
    expect(again.view.daily!.mine).toMatchObject({ wave: 2, waves: 6, stars });
  });

  it('asks everybody the same clues', async () => {
    const s = server();
    const [a, b] = [await s.join('aaaa', 'rarest'), await s.join('bbbb', 'rarest')];
    a.start(); b.start();
    expect(a.view.rarest!.clue.id).toBe(b.view.rarest!.clue.id);
  });

  it('is played alone: no bots, no other game, no friend by code', async () => {
    const s = server();
    const a = await s.join('aaaa');
    s.wait(5000);
    expect(a.view.seats).toHaveLength(1);
    expect(a.act({ t: 'bots', n: 3 }).ok).toBe(false);
    expect(a.act({ t: 'game', game: 'globe' }).ok).toBe(false);
    const b = await s.join('bbbb', 'run', a.view.code);
    expect(b.view.seats.map((x) => x.name)).toEqual(['bbbb']);
  });

  it('keeps the score of the one try, shows the place, and does not start again', async () => {
    const s = server();
    const a = await s.join('aaaa');
    a.start();
    expect(s.pop(a)).toMatchObject({ ok: true });
    const score = a.view.seats[0].score;
    expect(score).toBeGreaterThan(0);
    a.leave();
    await soon();
    const again = await s.join('aaaa');
    expect(again.view.daily).toMatchObject({ state: 'ok', of: 1, mine: { score, place: 1 } });
    expect(again.act({ t: 'ready', on: true }).ok).toBe(false);
  });

  it('uses up the try of somebody who saw a second clue, even without a point', async () => {
    const s = server();
    const a = await s.join('aaaa', 'rarest');
    a.start();
    while (a.view.phase.round < 2) s.wait(1000);
    a.leave();
    await soon();
    expect((await s.join('aaaa', 'rarest')).view.daily!.mine).toMatchObject({ score: 0 });
  });

  it('lets somebody who lost the connection finish the same run', async () => {
    const s = server();
    const a = await s.join('aaaa');
    a.start();
    s.pop(a);
    const { letters } = a.view.blast!;
    a.close();
    s.wait(4 * 60_000);
    const back = await s.join('aaaa');
    expect(back.view.phase.name).toBe('blast');
    expect(back.view.blast!.letters).toBe(letters);
  });

  it('counts the points of somebody who never came back', async () => {
    const board = new MemoryBoard();
    const s = server(board);
    const a = await s.join('aaaa');
    a.start();
    s.pop(a);
    a.close();
    s.wait(16 * 60_000);
    await soon();
    expect((await board.load({ day: '2026-12-24', lang: 'en', game: 'run' }, 'aaaa')).mine).not.toBeNull();
  });

  it('does not use up the try of somebody who only looked', async () => {
    const s = server();
    const a = await s.join('aaaa');
    a.start();
    a.leave();
    await soon();
    expect((await s.join('aaaa')).view.daily!.mine).toBeNull();
  });

  it('waits for the board before it starts, and still lets people play when the board is down', async () => {
    const slow = server({ load: () => new Promise(() => {}), record: () => new Promise(() => {}) });
    const a = await slow.join('aaaa');
    expect(a.view.daily!.state).toBe('loading');
    expect(a.act({ t: 'ready', on: true }).ok).toBe(false);
    const down = server({ load: () => Promise.reject(new Error('down')), record: () => Promise.reject(new Error('down')) });
    const b = await down.join('bbbb');
    expect(b.view.daily!.state).toBe('off');
    expect(b.start().ok).toBe(true);
    expect(b.view.phase.name).toBe('blast');
  });

  it('does not skip a clue because the only player lost the connection for a moment', async () => {
    const s = server();
    const a = await s.join('aaaa', 'rarest');
    a.start();
    s.wait(3000);
    expect(a.view.phase.name).toBe('answer');
    a.close();
    s.wait(5000);
    expect((await s.join('aaaa', 'rarest')).view.phase).toMatchObject({ name: 'answer', round: 1 });
  });

  it('stops the clock while nobody is there', async () => {
    const s = server();
    const a = await s.join('aaaa', 'rarest');
    a.start();
    s.wait(3000);
    const left = () => a.view.phase.endsAt! - s.now();
    const had = left();
    a.close();
    s.wait(5 * 60_000);
    const back = await s.join('aaaa', 'rarest');
    expect(back.view.phase).toMatchObject({ name: 'answer', round: 1 });
    expect(Math.abs(back.view.phase.endsAt! - s.now() - had)).toBeLessThan(400);
  });

  it('comes back to a run that began before midnight', async () => {
    const s = server();
    const a = await s.join('aaaa');
    s.skip(Date.UTC(2026, 11, 24, 23, 58) - s.now());
    a.start();
    s.pop(a);
    a.close();
    s.wait(4 * 60_000);
    const back = await s.join('aaaa');
    expect(back.view.phase.name).toBe('blast');
    expect(back.view.daily!.day).toBe('2026-12-24');
  });

  it('writes the score down later when the board was away', async () => {
    const board = new MemoryBoard();
    let up = true;
    const s = server({ load: (...x) => board.load(...x), record: (...x) => (up ? board.record(...x) : Promise.reject(new Error('down'))) });
    const a = await s.join('aaaa');
    a.start();
    s.pop(a);
    up = false;
    a.leave();
    await soon();
    up = true;
    s.wait(11_000);
    await soon();
    expect((await s.join('aaaa')).view.daily!.mine).not.toBeNull();
  });

  it('gives up an empty friend room before a paused run', async () => {
    const s = server(undefined, { maxRooms: 2 });
    const a = await s.join('aaaa');
    a.start();
    a.close();
    const friend = s.hub.connect('f', { view: () => {}, fx: () => {}, moved: () => {} });
    friend.hello({ code: 'FFFF', name: 'f', look: { color: 0, hat: 0 }, lang: 'en' });
    friend.close();
    await s.join('bbbb');
    expect((await s.join('aaaa')).view.phase.name).toBe('blast');
  });

  it('refuses the daily where the server has none', async () => {
    const s = server(undefined, { daily: undefined });
    expect((await s.join('aaaa')).reply).toEqual({ ok: false, why: 'busy' });
  });
});

describe('the board', () => {
  const slot = { day: '2026-12-24', lang: 'en', game: 'run' } as const;
  const who = (name: string, score: number) => ({ name, look: { color: 1, hat: 1 }, score, wave: 2 });
  it('keeps the first score of each player and shares a place on a tie', async () => {
    const b = new MemoryBoard();
    await b.record(slot, 'k1', who('Noa', 50));
    await b.record(slot, 'k2', who('Dan', 90));
    await b.record(slot, 'k3', who('Lia', 50));
    const s = await b.record(slot, 'k1', who('Noa', 999));
    expect(s).toMatchObject({ of: 3, mine: { score: 50, place: 2 } });
    expect(s.top.map((r) => [r.name, r.score, r.place, r.me])).toEqual([['Dan', 90, 1, false], ['Noa', 50, 2, true], ['Lia', 50, 2, false]]);
    expect(JSON.stringify(s)).not.toMatch(/k[123]/);
  });
  it('draws the same numbers from the same words', () => {
    const [a, b, c] = [seeded('x'), seeded('x'), seeded('y')];
    const three = (f: () => number) => [f(), f(), f()];
    const first = three(a);
    expect(three(b)).toEqual(first);
    expect(three(c)).not.toEqual(first);
  });
});

describe('what a finished daily counts for', () => {
  const play = async (credit: HubDeps['credit'], owner: () => DailyOwner, end: 'leave' | 'close' = 'leave') => {
    let now = DAY;
    const hub = new Hub({ clues: { en: clues, he: [] }, globe: { en: words, he: words }, tally: new MemoryTally(), isWord: () => true, rng: Math.random, now: () => now, daily: new MemoryBoard(), credit });
    const wait = async (ms: number) => { for (let t = 0; t < ms; t += 1000) { now += 1000; hub.tick(); await soon(); } };
    let view = null as RoomView | null;
    const line = hub.connect('aaaa', { view: (v) => { view = v; }, fx: () => {}, moved: () => {} }, () => true, owner);
    line.hello({ daily: 'run', name: 'Noa', look: { color: 0, hat: 0 }, lang: 'en' });
    await wait(1000);
    line.act({ t: 'ready', on: true });
    await wait(8000);
    line.act({ t: 'pop', ids: view!.blast!.hint! });
    line[end]();
    // A closed page keeps its seat for a while, and counts once that is over.
    await wait(1_000_000);
  };

  it('tells the server once, with who played and what they did', async () => {
    const credit = vi.fn(async () => {});
    await play(credit, () => ({ user: 'u1', guest: 'g1' }));
    expect(credit).toHaveBeenCalledTimes(1);
    expect(credit).toHaveBeenCalledWith(
      expect.objectContaining({ day: '2026-12-24', lang: 'en', game: 'run' }),
      { user: 'u1', guest: 'g1' },
      expect.objectContaining({ name: 'Noa', words: 1, won: false, wave: 1, waves: 6 }),
    );
  });

  it('still knows the player after their page has closed', async () => {
    const credit = vi.fn(async () => {});
    await play(credit, () => ({ user: 'u1' }), 'close');
    expect(credit).toHaveBeenCalledWith(expect.anything(), { user: 'u1' }, expect.anything());
  });

  it('asks again until it is counted', async () => {
    const credit = vi.fn(async () => {}).mockRejectedValueOnce(new Error('away')).mockRejectedValueOnce(new Error('away'));
    await play(credit, () => ({ guest: 'g1' }));
    expect(credit).toHaveBeenCalledTimes(3);
  });

  it('counts for nobody when nobody is known', async () => {
    const credit = vi.fn(async () => {});
    await play(credit, () => ({}));
    expect(credit).not.toHaveBeenCalled();
  });
});
