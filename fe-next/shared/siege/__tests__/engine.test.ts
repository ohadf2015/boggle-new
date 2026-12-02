import { describe, it, expect } from 'vitest';
import { createSiege, tick, shoot, setAim, endSiege, toView, SIEGE_LANES } from '../engine';

const T0 = 1_000_000;
const make = (students = 4, roundSeconds = 120) => createSiege({ seed: 'ABC:1', students, roundSeconds, now: T0 });
const run = (s: ReturnType<typeof make>, fromMs: number, toMs: number) => {
  let state = s;
  for (let t = fromMs; t <= toMs; t += 1000) state = tick(state, T0 + t);
  return state;
};

describe('word siege engine', () => {
  it('is deterministic for a seed', () => {
    expect(make().queue).toEqual(make().queue);
  });

  it('scales total enemy health with class size', () => {
    const hp = (n: number) => make(n).queue.reduce((a, e) => a + e.hp, 0);
    expect(hp(24)).toBeGreaterThan(hp(4) * 3);
  });

  it('spawns waves and marches them toward the castle', () => {
    const s = run(make(), 0, 4000);
    expect(s.enemies.length).toBeGreaterThan(0);
    expect(s.enemies[0].pos).toBeGreaterThan(0);
  });

  it('an undefended castle loses health and is overrun', () => {
    const s = run(make(), 0, 200_000);
    expect(s.castle).toBe(0);
    expect(s.status).toBe('overrun');
  });

  it('a word damages the front enemy of the aimed lane and kills carry over', () => {
    let s = run(make(), 0, 4000);
    const front = s.enemies[0];
    s = setAim(s, 'dana', front.lane);
    const r = shoot(s, { username: 'dana', word: 'cats'.repeat(6), now: T0 + 4000 });
    expect(r.shot?.lane).toBe(front.lane);
    expect(r.state.enemies.find((e) => e.id === front.id)).toBeUndefined();
    expect(r.state.killed).toBeGreaterThan(0);
  });

  it('shoots the most advanced enemy when the aimed lane is empty', () => {
    let s = run(make(), 0, 4000);
    const empty = [0, 1, 2].find((l) => !s.enemies.some((e) => e.lane === l))!;
    s = setAim(s, 'dana', empty);
    const r = shoot(s, { username: 'dana', word: 'cat', now: T0 + 4000 });
    expect(r.shot?.lane).toBe(s.enemies[0].lane);
  });

  it('a lesson word strikes every occupied lane and freezes the march', () => {
    const s = run(make(24), 0, 20_000);
    const r = shoot(s, { username: 'dana', word: 'orbit', fromLesson: true, now: T0 + 20_000 });
    const lanes = new Set(s.enemies.map((e) => e.lane));
    for (const lane of lanes) {
      const before = s.enemies.filter((e) => e.lane === lane).reduce((a, e) => a + e.hp, 0);
      const after = r.state.enemies.filter((e) => e.lane === lane).reduce((a, e) => a + e.hp, 0);
      expect(after).toBeLessThan(before);
    }
    const frozen = tick(r.state, T0 + 21_000);
    expect(frozen.enemies[0].pos).toBeCloseTo(r.state.enemies[0].pos);
  });

  it('a long word upgrades the tower in its lane, capped', () => {
    let s = run(make(24), 0, 4000);
    const lane = s.enemies[0].lane;
    s = setAim(s, 'dana', lane);
    for (let i = 0; i < 6; i++) s = shoot(s, { username: 'dana', word: 'planet', now: T0 + 4000 }).state;
    expect(Math.max(...s.towers)).toBe(3);
    expect(s.towers).toHaveLength(SIEGE_LANES);
  });

  it('wins once every enemy is down, and ignores words after that', () => {
    let s = make(1, 60);
    for (let t = 1000; t <= 60_000 && s.status === 'fighting'; t += 1000) {
      s = tick(s, T0 + t);
      s = shoot(s, { username: 'dana', word: 'supercalifragilistic', now: T0 + t }).state;
    }
    expect(s.status).toBe('won');
    expect(shoot(s, { username: 'dana', word: 'cat', now: T0 + 61_000 }).shot).toBeNull();
  });

  it('a castle still standing when the clock ends has held', () => {
    expect(endSiege(run(make(), 0, 4000)).status).toBe('held');
  });

  it('view carries lane aim counts and clamps positions', () => {
    const v = toView(setAim(setAim(make(), 'a', 1), 'b', 1));
    expect(v.aim).toEqual([0, 2, 0]);
    expect(setAim(make(), 'a', 9).aim).toEqual({});
  });
});
