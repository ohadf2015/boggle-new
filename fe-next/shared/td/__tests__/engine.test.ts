import { describe, it, expect } from 'vitest';
import { createGame, step, build, upgrade, sell, callWave, answerWord, reinforce, spawnEnemy, DT } from '../engine';
import { damageAfterArmour, pickTarget } from '../combat';
import { PADS, PATH_LENGTH, pointAt } from '../map';
import { TOWERS, ENEMIES, WAVE_COUNT, BOSS_WAVES } from '../config';
import type { TdState } from '../types';

const run = (s: TdState, seconds: number) => {
  const events = [];
  for (let i = 0; i < Math.round(seconds / DT); i++) events.push(...step(s));
  return events;
};
const distNear = (x: number, y: number) => {
  let best = 0;
  for (let d = 0; d <= PATH_LENGTH; d += 2) {
    const p = pointAt(d);
    const q = pointAt(best);
    if (Math.hypot(p.x - x, p.y - y) < Math.hypot(q.x - x, q.y - y)) best = d;
  }
  return best;
};
const quiet = () => {
  const s = createGame();
  s.phase = 'wave';
  s.spawnQueue = [];
  s.nextWaveIn = Infinity;
  return s;
};

describe('tower defence map', () => {
  it('Given the path, when walked, then it starts off-map and ends at the castle', () => {
    expect(pointAt(0).y).toBeLessThan(0);
    expect(pointAt(PATH_LENGTH).y).toBeGreaterThan(650);
    expect(PADS).toHaveLength(8);
  });

  it('Given every pad, then none sits on the path', () => {
    for (const pad of PADS) {
      let nearest = Infinity;
      for (let d = 0; d <= PATH_LENGTH; d += 4) {
        const p = pointAt(d);
        nearest = Math.min(nearest, Math.hypot(p.x - pad.x, p.y - pad.y));
      }
      expect(nearest, `pad ${pad.id}`).toBeGreaterThan(40);
    }
  });
});

describe('tower defence economy', () => {
  it('Given gold, when a tower is built, then its cost is paid and a poor player cannot build', () => {
    const s = createGame();
    const before = s.gold;
    expect(build(s, 0, 'arrow')).toBe(true);
    expect(s.gold).toBe(before - TOWERS.arrow.tiers[0].cost);
    expect(build(s, 0, 'cannon')).toBe(false);
    s.gold = 0;
    expect(build(s, 1, 'arrow')).toBe(false);
  });

  it('Given a tower, when upgraded twice, then it reaches tier 3 and stops there', () => {
    const s = createGame();
    s.gold = 10_000;
    build(s, 0, 'mage');
    expect(upgrade(s, 0)).toBe(true);
    expect(upgrade(s, 0)).toBe(true);
    expect(upgrade(s, 0)).toBe(false);
    expect(s.towers[0]!.tier).toBe(3);
  });

  it('Given a built and upgraded tower, when sold, then 70% of everything spent comes back and the pad frees', () => {
    const s = createGame();
    s.gold = 1000;
    build(s, 2, 'cannon');
    upgrade(s, 2);
    const spent = TOWERS.cannon.tiers[0].cost + TOWERS.cannon.tiers[1].cost;
    const goldBefore = s.gold;
    expect(sell(s, 2)).toBe(true);
    expect(s.gold).toBe(goldBefore + Math.floor(spent * 0.7));
    expect(s.towers[2]).toBeUndefined();
  });

  it('Given a kill, then the enemy bounty is paid and the meter charges', () => {
    const s = quiet();
    const e = spawnEnemy(s, 'grunt');
    e.hp = 1;
    build(s, 0, 'arrow');
    e.dist = 300;
    const events = run(s, 3);
    expect(events.some((ev) => ev.type === 'kill')).toBe(true);
    expect(s.gold).toBe(createGame().gold - TOWERS.arrow.tiers[0].cost + ENEMIES.grunt.gold);
    expect(s.meter).toBeGreaterThan(0);
  });

  it('Given the next wave is counting down, when called early, then it starts now and pays a bonus for the time skipped', () => {
    const s = createGame();
    const gold = s.gold;
    const wait = s.nextWaveIn;
    expect(callWave(s)).toBe(true);
    expect(s.wave).toBe(1);
    expect(s.gold).toBe(gold + Math.ceil(wait) * 2);
  });
});

describe('tower defence combat', () => {
  it('Given armour, then physical damage is cut flat but never below 1, and piercing ignores it', () => {
    expect(damageAfterArmour(12, 10, false)).toBe(2);
    expect(damageAfterArmour(5, 10, false)).toBe(1);
    expect(damageAfterArmour(40, 10, true)).toBe(40);
  });

  it('Given two enemies in range, then a tower targets the one furthest along the path', () => {
    const s = quiet();
    const a = spawnEnemy(s, 'grunt');
    const b = spawnEnemy(s, 'grunt');
    a.dist = 280;
    b.dist = 320;
    for (const e of [a, b]) Object.assign(e, pointAt(e.dist));
    build(s, 0, 'arrow');
    expect(pickTarget(s, s.towers[0]!)?.id).toBe(b.id);
  });

  it('Given a cannon shell, then everything inside the splash is hit and the rest is not', () => {
    const s = quiet();
    build(s, 0, 'cannon');
    const near = [spawnEnemy(s, 'grunt'), spawnEnemy(s, 'grunt'), spawnEnemy(s, 'grunt')];
    near.forEach((e, i) => (e.dist = 300 + i * 8));
    const far = spawnEnemy(s, 'grunt');
    far.dist = 1400;
    for (const e of s.enemies) Object.assign(e, pointAt(e.dist));
    s.frozenFor = 99;
    run(s, 2);
    for (const e of near) expect(e.hp).toBeLessThan(e.maxHp);
    expect(far.hp).toBe(far.maxHp);
  });

  it('Given a runner, then a cannon shell lands where it was and misses', () => {
    const s = quiet();
    build(s, 0, 'cannon');
    const r = spawnEnemy(s, 'runner');
    r.dist = 240;
    run(s, 1.2);
    expect(r.hp).toBe(r.maxHp);
  });

  it('Given two frost hits, then slows do not add up: the strongest one applies', () => {
    const s = quiet();
    s.gold = 10_000;
    build(s, 0, 'frost');
    build(s, 3, 'frost');
    upgrade(s, 3);
    upgrade(s, 3);
    const e = spawnEnemy(s, 'brute');
    e.dist = distNear(320, 270);
    e.hp = e.maxHp = 1e6;
    run(s, 2);
    expect(e.slow).toBeCloseTo(TOWERS.frost.branches[0].slow!, 5);
  });

  it('Given a slowed enemy, then it walks slower than an unslowed one', () => {
    const s = quiet();
    const a = spawnEnemy(s, 'grunt');
    const b = spawnEnemy(s, 'grunt');
    a.slow = 0.5;
    a.slowFor = 10;
    run(s, 1);
    expect(a.dist / a.pace).toBeCloseTo(b.dist / b.pace / 2, 0);
  });
});

describe('tower defence waves and lives', () => {
  it('Given an enemy reaches the castle, then lives drop by its cost', () => {
    const s = quiet();
    const e = spawnEnemy(s, 'brute');
    e.dist = PATH_LENGTH - 1;
    run(s, 0.5);
    expect(s.lives).toBe(createGame().lives - ENEMIES.brute.lives);
    expect(s.enemies).toHaveLength(0);
  });

  it('Given a run, then it has fifteen waves and every boss wave brings a boss, the king last', () => {
    const s = createGame({ seed: 7 });
    expect(s.plan).toHaveLength(WAVE_COUNT);
    for (const w of BOSS_WAVES) expect(s.plan[w - 1]!.bosses.length).toBeGreaterThan(0);
    expect(s.plan[WAVE_COUNT - 1]!.bosses).toContain('king');
  });

  it('Given lives run out, then the game is lost', () => {
    const s = quiet();
    s.lives = 1;
    spawnEnemy(s, 'grunt').dist = PATH_LENGTH - 1;
    const events = run(s, 0.5);
    expect(s.phase).toBe('lost');
    expect(events.some((e) => e.type === 'lost')).toBe(true);
  });

  it('Given the same inputs, then two games end in the same state', () => {
    const play = () => {
      const s = createGame();
      build(s, 0, 'arrow');
      callWave(s);
      run(s, 40);
      return JSON.stringify(s);
    };
    expect(play()).toBe(play());
  });
});

describe('tower defence reinforcements', () => {
  const ready = () => {
    const s = quiet();
    s.meter = s.meterMax;
    return s;
  };

  it('Given the meter is not full, then no question is asked and nothing can be called', () => {
    const s = quiet();
    expect(answerWord(s, true)).toBe(false);
    expect(reinforce(s, 'gold')).toBe(false);
  });

  it('Given a full meter and a right answer, then one reinforcement can be chosen and the meter empties', () => {
    const s = ready();
    expect(answerWord(s, true)).toBe(true);
    const gold = s.gold;
    expect(reinforce(s, 'gold')).toBe(true);
    expect(s.gold).toBeGreaterThan(gold);
    expect(s.meter).toBe(0);
    expect(reinforce(s, 'gold')).toBe(false);
  });

  it('Given a reinforcement was used, then the next one needs more kills, so late swarms do not chain word cards', () => {
    const s = ready();
    const first = s.meterMax;
    answerWord(s, true);
    reinforce(s, 'gold');
    expect(s.meterMax).toBeGreaterThan(first);
  });

  it('Given a wrong answer, then nothing is granted and the meter is locked for a short cooldown', () => {
    const s = ready();
    expect(answerWord(s, false)).toBe(true);
    expect(s.reinforcementReady).toBe(false);
    expect(s.meterLockedFor).toBeGreaterThan(0);
    const kill = spawnEnemy(s, 'grunt');
    kill.hp = 0;
    run(s, 0.1);
    expect(s.meter).toBeLessThan(s.meterMax);
  });

  it('Given a meteor, then the densest group takes heavy damage through armour', () => {
    const s = ready();
    answerWord(s, true);
    const pack = [0, 1, 2, 3].map(() => spawnEnemy(s, 'brute'));
    pack.forEach((e, i) => Object.assign(e, { dist: 600 + i * 6 }, pointAt(600 + i * 6)));
    const lone = spawnEnemy(s, 'brute');
    Object.assign(lone, { dist: 1200 }, pointAt(1200));
    reinforce(s, 'meteor');
    run(s, 1.5);
    for (const e of pack) expect(e.maxHp - e.hp).toBeGreaterThanOrEqual(250);
    expect(lone.hp).toBe(lone.maxHp);
  });

  it('Given knights, then they hold the leading enemy on the path', () => {
    const s = ready();
    answerWord(s, true);
    const e = spawnEnemy(s, 'brute');
    e.hp = e.maxHp = 1e6;
    e.dist = 500;
    reinforce(s, 'knights');
    run(s, 4);
    const held = e.dist;
    run(s, 2);
    expect(e.dist).toBeCloseTo(held, 3);
    expect(s.knights).not.toBeNull();
  });

  it('Given freeze, then every enemy stops for a few seconds and then walks again', () => {
    const s = ready();
    answerWord(s, true);
    const e = spawnEnemy(s, 'runner');
    reinforce(s, 'freeze');
    run(s, 2);
    expect(e.dist).toBe(0);
    run(s, 6);
    expect(e.dist).toBeGreaterThan(0);
  });
});

describe('tower defence crowd', () => {
  it('Given a wave, then enemies walk side by side in different lanes, close to the road centre', () => {
    const s = quiet();
    const pack = [0, 1, 2, 3, 4, 5].map(() => spawnEnemy(s, 'grunt'));
    run(s, 2);
    const offsets = pack.map((e) => {
      const c = pointAt(e.dist);
      return Math.hypot(e.x - c.x, e.y - c.y);
    });
    expect(Math.max(...offsets)).toBeLessThanOrEqual(15);
    expect(new Set(pack.map((e) => e.lane)).size).toBeGreaterThan(3);
  });

  it('Given enemies of one kind, then their pace differs a little but stays within 10%', () => {
    const s = quiet();
    const pack = [0, 1, 2, 3, 4, 5].map(() => spawnEnemy(s, 'grunt'));
    run(s, 4);
    const dists = pack.map((e) => e.dist);
    const base = ENEMIES.grunt.speed * 4;
    expect(new Set(dists.map((d) => Math.round(d))).size).toBeGreaterThan(3);
    for (const d of dists) expect(Math.abs(d - base) / base).toBeLessThanOrEqual(0.1);
  });

  it('Given a wave group, then spawns are not evenly spaced, and the same game spawns the same way', () => {
    const gaps = () => {
      const s = createGame();
      callWave(s);
      const at = s.spawnQueue.map((q) => q.at);
      return at.slice(1).map((t, i) => +(t - at[i]!).toFixed(3));
    };
    const g = gaps();
    expect(new Set(g).size).toBeGreaterThan(2);
    expect(gaps()).toEqual(g);
  });
});
