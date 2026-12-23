import { describe, expect, it } from 'vitest';
import { Lexicon } from '../globe/lexicon';
import { cleanName } from '../people';
import { Room, DEFAULT_BOTS, EMPTY_ROOM_MS, NUDGE_MS } from '../room';
import { MemoryTally } from '../rarest/crowd';
import type { ClueData } from '../rarest/types';
import type { RoomView } from '../types';

const clue = (id: string, kind: 'list' | 'rule' = 'list'): ClueData => ({
  id, text: id, kind, rule: kind === 'rule' ? { contains: 'cat' } : undefined, show: {},
  crowd: kind === 'rule' ? { catch: 300, location: 90, vacation: 12 } : { dog: 400, cat: 300, horse: 120, newt: 9, axolotl: 1 },
});
const CLUES = [clue('a'), clue('b'), clue('c'), clue('d', 'rule'), clue('e', 'rule')];
const LOOK = { color: 0, hat: 0 };

function setup(over: Partial<ConstructorParameters<typeof Room>[0]> = {}) {
  let seed = 7;
  const rng = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const tally = new MemoryTally();
  const room = new Room({ code: 'ABCD', now: 0, lang: 'en', clues: CLUES, tally, lexicon: new Lexicon('cat dog'), isWord: (w) => w === 'scatter', rng, ...over });
  let now = 0;
  const run = (ms: number) => { for (const end = now + ms; now < end; ) room.tick((now += 100)); };
  /** Tick until the room reaches a phase. */
  const until = (name: RoomView['phase']['name'], id: string) => {
    for (let i = 0; i < 4000 && room.view(id, now).phase.name !== name; i++) room.tick((now += 100));
    return room.view(id, now);
  };
  return { room, tally, run, until, time: () => now, view: (id: string) => room.view(id, now) };
}
const solo = (r: ReturnType<typeof setup>) => { r.room.act(id0(r), { t: 'bots', n: 0 }, r.time()); };
const id0 = (r: ReturnType<typeof setup>) => r.room.join('k1', { name: 'Noa', look: LOOK }, r.time())!;

describe('lobby', () => {
  it('fills up with labelled bots by itself, so nobody waits alone', () => {
    const r = setup();
    const me = id0(r);
    r.run(8000);
    const bots = r.view(me).seats.filter((s) => s.bot);
    expect(bots).toHaveLength(DEFAULT_BOTS);
    expect(new Set(r.view(me).seats.map((s) => s.look.color)).size).toBe(DEFAULT_BOTS + 1);
  });

  it('starts on time for somebody who keeps saying they are ready', () => {
    const r = setup();
    const me = id0(r);
    r.run(3000);
    for (let i = 0; i < 10; i++) { r.room.act(me, { t: 'ready', on: true }, r.time()); r.run(100); }
    expect(r.view(me).phase.name).toBe('countdown');
  });

  it('starts right away when the only person is ready', () => {
    const r = setup();
    const me = id0(r);
    r.run(3000);
    r.room.act(me, { t: 'ready', on: true }, r.time());
    r.run(700);
    expect(r.view(me).phase.name).toBe('countdown');
  });

  it('does not let one slow person hold up the others', () => {
    const r = setup();
    const me = id0(r);
    const other = r.room.join('k2', { name: 'Dan', look: LOOK }, r.time())!;
    r.room.act(me, { t: 'ready', on: true }, r.time());
    r.run(1000);
    expect(r.view(other).startsAt).not.toBeNull();
    r.run(NUDGE_MS);
    expect(r.view(other).phase.name).toBe('countdown');
  });

  it('calls the start off when nobody is ready any more', () => {
    const r = setup();
    const me = id0(r);
    r.room.join('k2', { name: 'Dan', look: LOOK }, r.time());
    r.room.act(me, { t: 'ready', on: true }, r.time());
    r.room.act(me, { t: 'ready', on: false }, r.time());
    expect(r.view(me).startsAt).toBeNull();
  });

  it('gives a letter only to somebody who stands near it', () => {
    const r = setup();
    const me = id0(r);
    solo(r);
    const l = r.view(me).warm!.letters[0];
    const far = Math.hypot(l.x, l.z) < 0.1 ? 1 : -1.5;
    r.room.act(me, { t: 'move', x: l.x * far, z: l.z * far }, r.time());
    r.room.act(me, { t: 'move', x: l.x * far, z: l.z * far }, r.time());
    expect(r.room.act(me, { t: 'grab', id: l.id }, r.time()).ok).toBe(false);
    r.room.act(me, { t: 'move', x: l.x, z: l.z }, r.time());
    expect(r.room.act(me, { t: 'grab', id: l.id }, r.time()).ok).toBe(true);
    expect(r.view(me).warm!.got.filter(Boolean)).toHaveLength(1);
  });

  it('keeps everybody on the floor', () => {
    const r = setup();
    const me = id0(r);
    r.room.act(me, { t: 'move', x: 900, z: 0 }, r.time());
    expect(r.view(me).seats[0].x).toBeLessThan(5);
  });
});

describe('a full room', () => {
  it('gives a bot seat to a person, and says no only when eight people are in', () => {
    const r = setup();
    const me = id0(r);
    r.room.act(me, { t: 'bots', n: 5 }, r.time());
    r.run(12000);
    for (let i = 2; i <= 8; i++) expect(r.room.join(`k${i}`, { name: `P${i}`, look: LOOK }, r.time())).not.toBeNull();
    expect(r.view(me).seats).toHaveLength(8);
    expect(r.view(me).seats.some((s) => s.bot)).toBe(false);
    expect(r.room.join('k9', { name: 'Late', look: LOOK }, r.time())).toBeNull();
  });

  it.each(['rarest', 'globe', 'blast', 'run'] as const)('gives a bot seat to a friend who comes in the middle of %s', (game) => {
    const words = 'cat dog tone stone rate tear late seat nest rose';
    const r = setup({ lexicon: new Lexicon(words) });
    const me = id0(r);
    for (let i = 2; i <= 5; i++) r.room.join(`k${i}`, { name: `P${i}`, look: LOOK }, r.time());
    r.run(12000);
    expect(r.view(me).seats).toHaveLength(8);
    r.room.act(me, { t: 'game', game }, r.time());
    for (const s of r.view(me).seats) r.room.act(s.id, { t: 'ready', on: true }, r.time());
    const phase = { rarest: 'answer', globe: 'grab', blast: 'blast', run: 'blast' }[game] as RoomView['phase']['name'];
    r.until(phase, me);
    const friend = r.room.join('k6', { name: 'Late', look: LOOK }, r.time());
    expect(friend).not.toBeNull();
    r.run(1000);
    expect(r.view(friend!).seats).toHaveLength(8);
    expect(r.view(friend!).seats.filter((s) => s.bot)).toHaveLength(2);
    expect(r.view(friend!).phase.name).toBe(phase);
    // The next two friends get the last two; then the room is really full.
    for (const k of ['k7', 'k8']) expect(r.room.join(k, { name: k, look: LOOK }, r.time())).not.toBeNull();
    expect(r.room.join('k9', { name: 'Ninth', look: LOOK }, r.time())).toBeNull();
  });
});

describe('offline at the final whistle', () => {
  it('finds the same seat and score a moment later, and is let go after a while', () => {
    const r = setup({ lexicon: new Lexicon('cat dog tone stone rate tear late seat nest rose') });
    const me = id0(r);
    const dan = r.room.join('k2', { name: 'Dan', look: LOOK }, r.time())!;
    r.room.act(me, { t: 'game', game: 'blast' }, r.time());
    for (const id of [me, dan]) r.room.act(id, { t: 'ready', on: true }, r.time());
    const v = r.until('blast', me);
    r.run(v.phase.endsAt! - r.time() - 1000);
    r.room.gone(dan, r.time());
    r.run(3000);
    expect(r.view(me).phase.name).toBe('finale');
    expect(r.room.join('k2', { name: 'Dan', look: LOOK }, r.time())).toBe(dan);
    r.room.gone(dan, r.time());
    r.run(26_000);
    expect(r.view(me).phase.name).toBe('finale');
    expect(r.view(me).seats.some((s) => s.id === dan)).toBe(false);
  });
});

describe('a game', () => {
  const play = (r: ReturnType<typeof setup>, me: string) => {
    r.room.act(me, { t: 'ready', on: true }, r.time());
    return r.until('answer', me);
  };

  it('runs five rounds to a finale and straight into a rematch', () => {
    const r = setup();
    const me = id0(r);
    r.run(5000);
    play(r, me);
    const seen: number[] = [];
    for (let i = 0; i < 5; i++) {
      const v = r.until('answer', me);
      seen.push(v.phase.round);
      r.room.act(me, { t: 'answer', word: v.rarest!.clue!.id < 'd' ? 'horse' : 'scatter' }, r.time());
      r.until('reveal', me);
    }
    expect(seen).toEqual([1, 2, 3, 4, 5]);
    const end = r.until('finale', me);
    expect(end.rarest!.finale!.order).toHaveLength(end.seats.length);
    expect(end.seats.reduce((a, s) => a + s.wins, 0)).toBe(1);
    r.room.act(me, { t: 'ready', on: true }, r.time());
    const again = r.until('answer', me);
    expect(again.phase.round).toBe(1);
    expect(again.seats.every((s) => s.score === 0)).toBe(true);
    expect(again.seats.reduce((a, s) => a + s.wins, 0)).toBe(1);
  });

  it('keeps answers secret until the reveal', () => {
    const r = setup();
    const me = id0(r);
    const other = r.room.join('k2', { name: 'Dan', look: LOOK }, r.time())!;
    solo(r);
    r.room.act(other, { t: 'ready', on: true }, r.time());
    play(r, me);
    const clueId = r.view(me).rarest!.clue!.id;
    r.room.act(other, { t: 'answer', word: clueId < 'd' ? 'axolotl' : 'vacation' }, r.time());
    expect(JSON.stringify(r.view(me))).not.toMatch(/axolotl|vacation/);
    expect(r.view(me).seats.find((s) => s.id === other)!.locked).toBe(true);
    expect(r.view(other).rarest!.mine).toMatch(/axolotl|vacation/);
  });

  it('moves on as soon as everybody has answered', () => {
    const r = setup();
    const me = id0(r);
    solo(r);
    const v = play(r, me);
    r.room.act(me, { t: 'answer', word: v.rarest!.clue!.id < 'd' ? 'dog' : 'catch' }, r.time());
    r.run(1500);
    expect(r.view(me).phase.name).toBe('reveal');
  });

  it('gives the seat and the score back after a dropped connection', () => {
    const r = setup();
    const me = id0(r);
    r.run(3000);
    const v = play(r, me);
    r.room.act(me, { t: 'answer', word: v.rarest!.clue!.id < 'd' ? 'newt' : 'vacation' }, r.time());
    r.until('reveal', me);
    const score = r.view(me).seats.find((s) => s.id === me)!.score;
    expect(score).toBeGreaterThan(0);
    r.room.gone(me, r.time());
    r.run(4000);
    expect(r.room.join('k1', { name: 'x', look: LOOK }, r.time())).toBe(me);
    const back = r.view(me).seats.find((s) => s.id === me)!;
    expect(back).toMatchObject({ connected: true, name: 'Noa' });
    expect(back.score).toBeGreaterThanOrEqual(score);
  });

  it('goes on when somebody leaves, whoever opened the room', () => {
    const r = setup();
    const first = id0(r);
    const other = r.room.join('k2', { name: 'Dan', look: LOOK }, r.time())!;
    r.room.act(other, { t: 'ready', on: true }, r.time());
    play(r, first);
    r.room.leave(first, r.time());
    expect(r.until('reveal', other).phase.name).toBe('reveal');
    expect(r.until('standings', other).phase.name).toBe('standings');
  });

  it('lets a latecomer watch this round and play the next', () => {
    const r = setup();
    const me = id0(r);
    r.run(3000);
    play(r, me);
    const late = r.room.join('k2', { name: 'Late', look: LOOK }, r.time())!;
    expect(r.view(late).seats.find((s) => s.id === late)!.waiting).toBe(true);
    expect(r.room.act(late, { t: 'answer', word: 'dog' }, r.time())).toEqual({ ok: false, why: 'not-now' });
    r.until('standings', me);
    r.until('answer', me);
    expect(r.view(late).seats.find((s) => s.id === late)!.waiting).toBe(false);
  });

  it('adds only real people to the tally', () => {
    const r = setup();
    const me = id0(r);
    r.run(6000);
    const v = play(r, me);
    const id = v.rarest!.clue!.id;
    r.room.act(me, { t: 'answer', word: id < 'd' ? 'newts' : 'scatter' }, r.time());
    r.until('reveal', me);
    const said = r.tally.get(`en:${id}`);
    expect([...said.values()].reduce((a, b) => a + b, 0)).toBe(1);
    expect([...said.keys()][0]).toBe(id < 'd' ? 'newt' : 'scatter');
  });
});

describe('housekeeping', () => {
  it('stays open while people are in and closes a while after the last one left', () => {
    const r = setup();
    const me = id0(r);
    r.run(EMPTY_ROOM_MS + 1000);
    expect(r.room.isDead(r.time())).toBe(false);
    r.room.gone(me, r.time());
    r.run(EMPTY_ROOM_MS - 5000);
    expect(r.room.isDead(r.time())).toBe(false);
    r.run(10_000);
    expect(r.room.isDead(r.time())).toBe(true);
  });

  it('cleans names and tells twins apart', () => {
    expect(cleanName('  a\u202eb   c ')).toBe('ab c');
    expect(cleanName('')).toBe('Player');
    const r = setup();
    const me = id0(r);
    r.room.join('k2', { name: 'Noa', look: LOOK }, 0);
    expect(r.view(me).seats.filter((s) => !s.bot).map((s) => s.name)).toEqual(['Noa', 'Noa 2']);
  });
});
