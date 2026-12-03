import { CANNON_FLIGHT, ELITE_ARMOUR, ELITE_REGEN, ENEMIES, isBoss, RUNE_BONUS, TOWERS, WARD_BREAK_CHARGE, WARD_RESIST } from './config';
import { PADS, routeLength } from './map';
import { towerStats, type Stats } from './stats';
import type { Enemy, Point, Projectile, TdEvent, TdState, Tower } from './types';

export function damageAfterArmour(damage: number, armour: number, pierce: boolean): number {
  return pierce ? damage : Math.max(1, damage - armour);
}

const alive = (e: Enemy) => e.hp > 0;
const dist2 = (a: Point, b: Point) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
export const armourOf = (e: Enemy) => (e.shredFor > 0 ? 0 : ENEMIES[e.kind].armour + (e.elite === 'armoured' ? ELITE_ARMOUR : 0));

const inRange = (s: TdState, at: Point, range: number) => s.enemies.filter((e) => alive(e) && e.y >= 0 && dist2(e, at) <= range * range);

export const toGo = (e: Enemy) => routeLength(e.route) - e.dist;
/** Bosses in range come first, then whoever is closest to the castle. */
const rank = (e: Enemy) => toGo(e) - (isBoss(e.kind) ? 1e5 : 0);

/** Towers shoot a boss in range first, otherwise the enemy closest to the castle. */
export function pickTarget(s: TdState, tower: Tower, range = towerStats(s, tower).range, skip: number[] = []): Enemy | null {
  let best: Enemy | null = null;
  for (const e of inRange(s, PADS[tower.pad]!, range)) {
    if (skip.includes(e.id)) continue;
    if (!best || rank(e) < rank(best)) best = e;
  }
  return best;
}

export function charge(s: TdState, amount: number): void {
  if (s.meterLockedFor <= 0 && !s.reinforcementReady) s.meter = Math.min(s.meterMax, s.meter + amount * (s.boons.includes('scholar') ? 1.5 : 1));
}

/** A rune that names the enemy's ward strips it and hits harder; anything else is mostly shrugged off. */
export function hurt(s: TdState, e: Enemy, damage: number, pierce: boolean, events: TdEvent[], rune: number | null = null): void {
  if (!alive(e)) return;
  let dmg = damage * (e.shredFor > 0 ? 1.25 : 1);
  let through = pierce;
  let ward = 1;
  if (e.ward !== null) {
    if (rune === e.ward) {
      events.push({ type: 'wardBreak', enemy: e.id, word: e.ward, x: e.x, y: e.y });
      e.ward = null;
      dmg *= RUNE_BONUS;
      through = true;
      charge(s, WARD_BREAK_CHARGE);
    } else {
      ward = WARD_RESIST;
      events.push({ type: 'wardResist', enemy: e.id, x: e.x, y: e.y });
    }
  }
  const armour = armourOf(e);
  const amount = Math.max(1, Math.round(damageAfterArmour(dmg, armour, through) * ward));
  e.hp -= amount;
  events.push({ type: 'damage', enemy: e.id, amount, x: e.x, y: e.y, blocked: !through && armour > 0 && amount < dmg / 2 });
}

export function applySlow(e: Enemy, slow: number, seconds: number): void {
  if (e.slowFor <= 0 || slow > e.slow) {
    e.slow = slow;
    e.slowFor = seconds;
  } else if (slow === e.slow) e.slowFor = Math.max(e.slowFor, seconds);
}

function shoot(s: TdState, tower: Tower, st: Stats, target: Enemy, events: TdEvent[]): void {
  const spec = TOWERS[tower.kind];
  const pad = PADS[tower.pad]!;
  tower.shots += 1;
  const crit = !!st.critEvery && tower.shots % st.critEvery === 0;
  const flight = spec.homing ? Math.sqrt(dist2(pad, target)) / spec.speed : CANNON_FLIGHT * (st.range > 200 ? 1.4 : 1);
  const p: Projectile = {
    id: s.nextId++,
    tower: tower.kind,
    tier: tower.tier,
    branch: tower.branch,
    pad: tower.pad,
    x: pad.x,
    y: pad.y,
    from: { x: pad.x, y: pad.y },
    to: { x: target.x, y: target.y },
    target: target.id,
    damage: st.damage * (crit ? 3 : 1),
    flight,
    age: 0,
    rune: tower.rune,
    crit,
  };
  s.projectiles.push(p);
  events.push({ type: 'fire', tower: tower.kind, tier: tower.tier, pad: tower.pad, projectile: p.id, branch: tower.branch });
}

/** Blizzard frost has no projectile: every pulse chills and nicks everything around it. */
function pulse(s: TdState, tower: Tower, st: Stats, events: TdEvent[]): boolean {
  const pad = PADS[tower.pad]!;
  const victims = inRange(s, pad, st.range);
  if (!victims.length) return false;
  events.push({ type: 'fire', tower: tower.kind, tier: tower.tier, pad: tower.pad, projectile: 0, branch: tower.branch });
  events.push({ type: 'hit', tower: tower.kind, x: pad.x, y: pad.y, splash: st.range, branch: tower.branch });
  for (const e of victims) {
    hurt(s, e, st.damage, true, events, tower.rune);
    applySlow(e, st.slow ?? 0.5, st.slowSeconds ?? 1);
  }
  return true;
}

export function fireTowers(s: TdState, dt: number, events: TdEvent[]): void {
  for (const tower of Object.values(s.towers)) {
    if (!tower || tower.kind === 'barracks') continue;
    if (tower.stunned > 0) {
      tower.stunned -= dt;
      continue;
    }
    tower.cooldown -= dt;
    if (tower.cooldown > 0) continue;
    const st = towerStats(s, tower);
    if (st.aura) {
      tower.cooldown = pulse(s, tower, st, events) ? 1 / st.rate : 0;
      continue;
    }
    const target = pickTarget(s, tower, st.range);
    if (!target) {
      tower.cooldown = 0;
      continue;
    }
    const pad = PADS[tower.pad]!;
    tower.cooldown = 1 / st.rate;
    tower.aim = Math.atan2(target.y - pad.y, target.x - pad.x);
    shoot(s, tower, st, target, events);
    const taken = [target.id];
    for (let i = 1; i < (st.multishot ?? 1); i++) {
      const extra = pickTarget(s, tower, st.range, taken);
      if (!extra) break;
      taken.push(extra.id);
      shoot(s, tower, st, extra, events);
    }
  }
}

function chainFrom(s: TdState, first: Enemy, p: Projectile, links: number, events: TdEvent[]): void {
  const points: Point[] = [{ x: first.x, y: first.y }];
  const hit = [first.id];
  let from = first;
  let damage = p.damage;
  for (let i = 0; i < links; i++) {
    const next = inRange(s, from, 95).filter((e) => !hit.includes(e.id)).sort((a, b) => dist2(a, from) - dist2(b, from))[0];
    if (!next) break;
    damage *= 0.7;
    hurt(s, next, damage, true, events, p.rune);
    hit.push(next.id);
    points.push({ x: next.x, y: next.y });
    from = next;
  }
  if (points.length > 1) events.push({ type: 'chain', points });
}

function land(s: TdState, p: Projectile, events: TdEvent[]): void {
  const tower = s.towers[p.pad];
  const st = tower && tower.kind === p.tower ? towerStats(s, tower) : { ...TOWERS[p.tower].tiers[0], pierce: TOWERS[p.tower].pierce, shatter: false, combos: [] };
  events.push({ type: 'hit', tower: p.tower, x: p.to.x, y: p.to.y, splash: st.splash ?? 0, branch: p.branch, crit: p.crit });
  const victims = st.splash ? inRange(s, p.to, st.splash) : s.enemies.filter((e) => e.id === p.target && alive(e));
  for (const e of victims) {
    const dmg = st.shatter && e.slowFor > 0 ? p.damage * 1.5 : p.damage;
    hurt(s, e, dmg, st.pierce, events, p.rune);
    if (st.slow) applySlow(e, st.slow, st.slowSeconds ?? 2);
    if (st.burn) {
      e.burn = st.burn;
      e.burnFor = 3;
    }
    if (st.shred) e.shredFor = 4;
    if (st.stunEvery && tower && tower.shots % st.stunEvery === 0) e.stunFor = Math.max(e.stunFor, st.stunSeconds ?? 1);
  }
  const first = victims[0];
  if (st.chain && first) chainFrom(s, first, p, st.chain, events);
}

export function moveProjectiles(s: TdState, dt: number, events: TdEvent[]): void {
  const keep: Projectile[] = [];
  for (const p of s.projectiles) {
    const spec = TOWERS[p.tower];
    if (spec.homing) {
      const t = s.enemies.find((e) => e.id === p.target && alive(e));
      if (t) p.to = { x: t.x, y: t.y };
      const left = Math.sqrt(dist2(p, p.to));
      const stepLen = spec.speed * dt;
      p.age += dt;
      p.flight = p.age + left / spec.speed;
      if (left <= stepLen) {
        if (t) land(s, p, events);
        continue;
      }
      p.x += ((p.to.x - p.x) / left) * stepLen;
      p.y += ((p.to.y - p.y) / left) * stepLen;
    } else {
      p.age += dt;
      const k = Math.min(1, p.age / p.flight);
      p.x = p.from.x + (p.to.x - p.from.x) * k;
      p.y = p.from.y + (p.to.y - p.from.y) * k;
      if (k >= 1) {
        land(s, p, events);
        continue;
      }
    }
    keep.push(p);
  }
  s.projectiles = keep;
}

/** Burn ticks, regenerating elites heal, and timed effects run out. */
export function tickEffects(s: TdState, dt: number, events: TdEvent[]): void {
  for (const e of s.enemies) {
    if (!alive(e)) continue;
    if (e.burnFor > 0) {
      e.burnFor -= dt;
      e.hp -= e.burn * dt;
      if (e.hp <= 0) events.push({ type: 'damage', enemy: e.id, amount: Math.ceil(e.burn * dt), x: e.x, y: e.y, blocked: false });
    }
    if (e.shredFor > 0) e.shredFor -= dt;
    if (e.stunFor > 0) e.stunFor -= dt;
    if (e.elite === 'regen') e.hp = Math.min(e.maxHp, e.hp + e.maxHp * ELITE_REGEN * dt);
  }
}
