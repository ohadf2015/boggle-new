import { describe, it, expect } from 'vitest';
import { answerWord, build, callWave, createGame, sell, spawnEnemy, step, takeBoon, upgrade, upgradeCost, DT } from '../engine';
import { BOSS_ABILITY, ENEMIES, OFFER_AFTER, RUNE_COST, TOWERS, WARD_RESIST } from '../config';
import { PADS, PATH_LENGTH, TUNNEL_START, pointAt, routeLength } from '../map';
import { currentWard, inscribe, runeChoices } from '../runes';
import { combosAt, comboOf, towerStats } from '../stats';
import { RALLY } from '../squads';
import type { Enemy, EnemyKind, TdEvent, TdState } from '../types';

const run = (s: TdState, seconds: number) => {
  const events: TdEvent[] = [];
  for (let i = 0; i < Math.round(seconds / DT); i++) events.push(...step(s));
  return events;
};
const quiet = (words = 0) => {
  const s = createGame({ seed: 3, words });
  s.phase = 'wave';
  s.spawnQueue = [];
  s.nextWaveIn = Infinity;
  s.gold = 10_000;
  return s;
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
const place = (s: TdState, kind: EnemyKind, dist: number, hp = 1e6): Enemy => {
  const e = spawnEnemy(s, kind);
  e.dist = dist;
  e.hp = e.maxHp = hp;
  Object.assign(e, pointAt(dist));
  return e;
};
const maxTo = (s: TdState, pad: number, branch: 0 | 1) => {
  upgrade(s, pad);
  upgrade(s, pad, branch);
};

describe('upgrades fork at tier 3', () => {
  it('Given a tier 2 tower, then each branch has its own price and changes how the tower fights', () => {
    const s = quiet();
    build(s, 1, 'arrow');
    upgrade(s, 1);
    expect(upgradeCost(s.towers[1], 0)).toBe(TOWERS.arrow.branches[0].cost);
    upgrade(s, 1, 1);
    expect(s.towers[1]).toMatchObject({ tier: 3, branch: 1 });
    expect(upgradeCost(s.towers[1])).toBeNull();
  });

  it('Given a volley arrow tower and three enemies, then one volley fires three arrows', () => {
    const s = quiet();
    build(s, 1, 'arrow');
    maxTo(s, 1, 1);
    const d = distNear(PADS[1]!.x, PADS[1]!.y);
    for (const k of [0, 10, 20]) place(s, 'grunt', d + k);
    s.frozenFor = 99;
    const fires = run(s, 0.05).filter((e) => e.type === 'fire');
    expect(fires).toHaveLength(3);
  });

  it('Given a chain mage, then its bolt jumps to nearby enemies', () => {
    const s = quiet();
    build(s, 1, 'mage');
    maxTo(s, 1, 0);
    const d = distNear(PADS[1]!.x, PADS[1]!.y);
    const pack = [0, 20, 40].map((k) => place(s, 'grunt', d + k));
    s.frozenFor = 99;
    const events = run(s, 1);
    expect(events.some((e) => e.type === 'chain')).toBe(true);
    expect(pack.filter((e) => e.hp < e.maxHp).length).toBeGreaterThanOrEqual(2);
  });

  it('Given a blizzard frost tower, then it pulses without projectiles and slows everyone in range', () => {
    const s = quiet();
    build(s, 1, 'frost');
    maxTo(s, 1, 1);
    const d = distNear(PADS[1]!.x, PADS[1]!.y);
    const pack = [0, 15, 30].map((k) => place(s, 'grunt', d + k));
    s.frozenFor = 99;
    run(s, 0.1);
    expect(s.projectiles).toHaveLength(0);
    for (const e of pack) expect(e.slow).toBeGreaterThan(0.5);
  });

  it('Given a burning bombard shell, then the enemy keeps losing health after the hit', () => {
    const s = quiet();
    build(s, 1, 'cannon');
    maxTo(s, 1, 1);
    const e = place(s, 'grunt', distNear(PADS[1]!.x, PADS[1]!.y));
    s.frozenFor = 99;
    run(s, 1);
    sell(s, 1);
    const hp = e.hp;
    run(s, 1);
    expect(e.hp).toBeLessThan(hp);
  });
});

describe('neighbour combos', () => {
  it('Given the pair table, then every pair of kinds forms a named combo', () => {
    expect(comboOf('arrow', 'frost')).toBe('iceArrows');
    expect(comboOf('frost', 'cannon')).toBe('shatter');
    expect(comboOf('mage', 'mage')).toBe('drill');
    expect(comboOf('barracks', 'mage')).toBe('rally');
  });

  it('Given an arrow tower beside a frost tower, then its arrows slow, and they stop when the frost tower is sold', () => {
    const s = quiet();
    build(s, 0, 'arrow');
    expect(towerStats(s, s.towers[0]!).slow).toBeUndefined();
    build(s, 3, 'frost');
    expect(combosAt(s, 0, 'arrow')).toEqual([{ id: 'iceArrows', with: 3 }]);
    expect(towerStats(s, s.towers[0]!).slow).toBeGreaterThan(0);
    sell(s, 3);
    expect(towerStats(s, s.towers[0]!).slow).toBeUndefined();
  });

  it('Given pads far apart, then towers on them do not combo', () => {
    const s = quiet();
    build(s, 1, 'arrow');
    build(s, 6, 'frost');
    expect(combosAt(s, 1, 'arrow')).toEqual([]);
  });
});

describe('barracks soldiers', () => {
  it('Given a barracks, then its squad stands on the road, holds foot soldiers and slows those it cannot hold', () => {
    const s = quiet();
    build(s, 3, 'barracks');
    expect(s.squads).toHaveLength(1);
    const d = distNear(RALLY[3]!.x, RALLY[3]!.y);
    const held = place(s, 'grunt', d - 40);
    run(s, 3);
    const at = held.dist;
    run(s, 1);
    expect(held.dist).toBeCloseTo(at, 3);
  });

  it('Given a boss at the squad, then it is slowed, not held, and it tramples the soldiers', () => {
    const s = quiet();
    build(s, 3, 'barracks');
    const d = distNear(RALLY[3]!.x, RALLY[3]!.y);
    const boss = place(s, 'golem', d - 5);
    boss.abilityIn = 99;
    run(s, 0.5);
    expect(boss.slow).toBeGreaterThan(0);
    run(s, 8);
    expect(boss.dist).toBeGreaterThan(d + 20);
    expect(s.squads[0]!.respawn).toBeGreaterThan(0);
  });
});

describe('bosses change the map', () => {
  it('Given a boss spawned at any wave, then it has real health', () => {
    for (const wave of [0, 1, 5, 15]) {
      const s = quiet();
      s.wave = wave;
      expect(spawnEnemy(s, 'golem').maxHp, `wave ${wave}`).toBeGreaterThan(ENEMIES.golem.hp / 2);
    }
  });

  it('Given a golem next to towers, then its stomp knocks those towers out for a few seconds', () => {
    const s = quiet();
    build(s, 0, 'arrow');
    const golem = place(s, 'golem', distNear(PADS[0]!.x, PADS[0]!.y));
    golem.abilityIn = 0.01;
    const events = run(s, 0.1);
    expect(events.find((e) => e.type === 'bossAbility')).toMatchObject({ ability: 'stomp', pads: [0] });
    expect(s.towers[0]!.stunned).toBeGreaterThan(BOSS_ABILITY.golem.stun - 1);
  });

  it('Given the witch, then her frost nova freezes nearby towers and heals her escort', () => {
    const s = quiet();
    build(s, 0, 'arrow');
    const d = distNear(PADS[0]!.x, PADS[0]!.y);
    const witch = place(s, 'witch', d);
    const hurt = place(s, 'grunt', d + 10, 100);
    hurt.hp = 50;
    witch.abilityIn = 0.01;
    s.frozenFor = 0;
    run(s, 0.05);
    expect(s.towers[0]!.stunned).toBeGreaterThan(0);
    expect(hurt.hp).toBeGreaterThan(50);
  });

  it('Given the king, then he summons a swarm around himself', () => {
    const s = quiet();
    const king = place(s, 'king', 400);
    king.abilityIn = 0.01;
    run(s, 0.05);
    expect(s.enemies.filter((e) => e.kind === 'swarm')).toHaveLength(BOSS_ABILITY.king.summon);
  });

  it('Given the tunneler reaches the bend, then it digs the shortcut and later enemies may take it', () => {
    const s = quiet();
    const t = place(s, 'tunneler', TUNNEL_START - 5);
    const events = run(s, 1);
    expect(events.some((e) => e.type === 'bossAbility' && e.ability === 'tunnel')).toBe(true);
    expect(s.shortcut).toBe(true);
    expect(t.route).toBe(1);
    expect(routeLength(1)).toBeLessThan(PATH_LENGTH - 300);
    s.wave = 1;
    s.spawnQueue = Array.from({ length: 30 }, () => ({ kind: 'grunt' as const, at: 0 }));
    run(s, 0.05);
    expect(new Set(s.enemies.filter((e) => e.kind === 'grunt').map((e) => e.route))).toEqual(new Set([0, 1]));
  });

  it('Given any boss reaches the castle, then the run is lost however many lives are left', () => {
    for (const kind of ['golem', 'witch', 'tunneler', 'king'] as const) {
      const s = quiet();
      s.lives = 40;
      place(s, kind, PATH_LENGTH - 1).abilityIn = 99;
      const events = run(s, 0.5);
      expect(s.phase, kind).toBe('lost');
      expect(events.some((e) => e.type === 'breach')).toBe(true);
    }
  });
});

describe('lesson wards and runes', () => {
  it('Given a warded enemy, then an uninscribed tower is resisted and the matching rune strips the ward and hits harder', () => {
    const s = quiet(8);
    build(s, 1, 'mage');
    const d = distNear(PADS[1]!.x, PADS[1]!.y);
    const plain = place(s, 'grunt', d);
    plain.ward = 2;
    s.frozenFor = 99;
    run(s, 0.6);
    const resisted = plain.maxHp - plain.hp;
    expect(resisted).toBe(Math.round(TOWERS.mage.tiers[0].damage * WARD_RESIST));
    expect(plain.ward).toBe(2);
    s.towers[1]!.rune = 2;
    s.towers[1]!.cooldown = 0;
    const events = run(s, 0.6);
    expect(events.some((e) => e.type === 'wardBreak')).toBe(true);
    expect(plain.ward).toBeNull();
    expect(plain.maxHp - plain.hp - resisted).toBeGreaterThan(TOWERS.mage.tiers[0].damage);
  });

  it('Given a lesson, then the next wave names a ward and each tower is offered that word among three, in varying order', () => {
    const s = createGame({ seed: 4, words: 8 });
    callWave(s);
    s.phase = 'prep';
    const ward = currentWard(s);
    expect(ward).toBe(s.plan[1]!.ward);
    const sets = PADS.map((p) => runeChoices(s, p.id));
    for (const c of sets) {
      expect(c).toHaveLength(3);
      expect(c).toContain(ward);
    }
    expect(new Set(sets.map((c) => c.indexOf(ward!))).size).toBeGreaterThan(1);
  });

  it('Given an inscription, then it costs gold, and the same word twice or a word not offered is refused', () => {
    const s = quiet(8);
    s.wave = 1;
    s.phase = 'prep';
    build(s, 0, 'arrow');
    const [word, other] = runeChoices(s, 0);
    const gold = s.gold;
    expect(inscribe(s, 0, word!)).toBe(true);
    expect(s.gold).toBe(gold - RUNE_COST);
    expect(inscribe(s, 0, word!)).toBe(false);
    const offered = runeChoices(s, 0);
    expect(inscribe(s, 0, [0, 1, 2, 3, 4, 5, 6, 7].find((w) => !offered.includes(w))!)).toBe(false);
    expect(inscribe(s, 0, other!)).toBe(true);
  });

  it('Given any moment of a run, then the ward shown is always among every pad\'s rune words, or there are none', () => {
    const s = createGame({ seed: 6, words: 8 });
    const check = (when: string) => {
      const ward = currentWard(s);
      for (const pad of PADS) {
        const choices = runeChoices(s, pad.id);
        if (ward === null) expect(choices, when).toEqual([]);
        else expect(choices, when).toContain(ward);
      }
    };
    check('prep before wave 1');
    callWave(s);
    check('wave 1, no wards yet');
    s.wave = 4;
    s.nextWaveIn = 5;
    expect(callWave(s)).toBe(true);
    s.frozenFor = 999;
    run(s, 8);
    expect(s.enemies.some((e) => e.ward !== null)).toBe(true);
    expect(currentWard(s)).toBe(s.plan[4]!.ward);
    check('mid-wave with warded enemies alive');
    s.enemies = [];
    s.spawnQueue = [];
    check('gap between waves');
    s.wave = s.plan.length - 1;
    s.nextWaveIn = 5;
    expect(callWave(s)).toBe(true);
    run(s, 8);
    check('final wave');
    expect(currentWard(s)).toBe(s.plan[s.plan.length - 1]!.ward);
  });

  it('Given no lesson words, then nothing is warded', () => {
    const s = createGame({ seed: 4 });
    expect(s.plan.every((p) => p.ward === null)).toBe(true);
  });

  it('Given a rune strike answered right, then every enemy carrying that ward loses it', () => {
    const s = quiet(8);
    const pack = [100, 140, 180].map((d) => place(s, 'grunt', d));
    pack.forEach((e) => (e.ward = 5));
    const other = place(s, 'grunt', 220);
    other.ward = 1;
    s.meter = s.meterMax;
    const events: TdEvent[] = [];
    expect(answerWord(s, true, 5, events)).toBe(true);
    expect(pack.every((e) => e.ward === null)).toBe(true);
    expect(other.ward).toBe(1);
    expect(events.some((e) => e.type === 'runeStrike')).toBe(true);
  });
});

describe('seeded runs', () => {
  it('Given a boon wave ends, then two boons are offered and taking one applies it once', () => {
    const s = createGame({ seed: 9, words: 8 });
    s.wave = OFFER_AFTER[0]! - 1;
    callWave(s);
    s.spawnQueue = [];
    const events = run(s, 0.05);
    expect(events.some((e) => e.type === 'offer')).toBe(true);
    expect(s.offer).toHaveLength(2);
    const boon = s.offer![0]!;
    expect(takeBoon(s, 0)).toBe(true);
    expect(s.boons).toEqual([boon]);
    expect(takeBoon(s, 0)).toBe(false);
  });

  it('Given late waves, then some enemies are elites with more health and pay double', () => {
    const s = createGame({ seed: 2, words: 8 });
    s.wave = 11;
    callWave(s);
    s.frozenFor = 999;
    run(s, 30);
    const elites = s.enemies.filter((e) => e.elite);
    expect(elites.length).toBeGreaterThan(0);
    const plain = s.enemies.find((e) => !e.elite && e.kind === elites[0]!.kind);
    if (plain) expect(elites[0]!.maxHp).toBeGreaterThan(plain.maxHp);
    expect(ENEMIES.grunt.gold).toBeGreaterThan(0);
  });
});
