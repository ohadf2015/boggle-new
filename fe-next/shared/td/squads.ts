import { ENEMIES, KNIGHTS, SQUAD_REACH, SQUAD_RESPAWN, SQUAD_SLOW_REACH, isBoss } from './config';
import { applySlow, hurt, toGo } from './combat';
import { PADS, PATH_LENGTH, pointAt } from './map';
import { towerStats } from './stats';
import type { Enemy, Point, Squad, TdEvent, TdState } from './types';

/** Where a barracks sends its squad: the spot on the long road closest to the pad. */
export const RALLY: readonly Point[] = PADS.map((pad) => {
  let best = pointAt(0);
  for (let d = 0; d <= PATH_LENGTH; d += 4) {
    const p = pointAt(d);
    if ((p.x - pad.x) ** 2 + (p.y - pad.y) ** 2 < (best.x - pad.x) ** 2 + (best.y - pad.y) ** 2) best = p;
  }
  return best;
});

/** Rebuilds a barracks squad at full strength after it is built or upgraded. */
export function musterSquad(s: TdState, pad: number, events: TdEvent[]): void {
  s.squads = s.squads.filter((q) => q.pad !== pad);
  const tower = s.towers[pad];
  if (!tower || tower.kind !== 'barracks') return;
  const st = towerStats(s, tower);
  const count = st.soldiers ?? 2;
  const hp = Math.round((st.soldierHp ?? 100) * count);
  const at = RALLY[pad]!;
  s.squads.push({ pad, ...at, hp, maxHp: hp, count, dps: st.damage * count, hold: count + 1, respawn: 0 });
  events.push({ type: 'squadUp', pad, x: at.x, y: at.y });
}

const near = (a: Point, b: Point, r: number) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 <= r * r;

/** One standing group of soldiers holds up to `hold` foot soldiers, slows everything passing and trades blows. */
function engage(s: TdState, q: Pick<Squad, 'x' | 'y' | 'hold' | 'dps' | 'hp'> & { slow: number; rune: number | null }, dt: number, events: TdEvent[]): number {
  const live = s.enemies.filter((e) => e.hp > 0 && e.y >= 0);
  for (const e of live) if (near(e, q, SQUAD_SLOW_REACH)) applySlow(e, q.slow, 0.3);
  const reach = live.filter((e) => near(e, q, SQUAD_REACH)).sort((a, b) => toGo(a) - toGo(b));
  const held = reach.filter((e) => !isBoss(e.kind)).slice(0, q.hold);
  for (const e of held) e.blocked = true;
  const fighting: Enemy[] = [...held, ...reach.filter((e) => isBoss(e.kind))];
  let bitten = 0;
  for (const e of fighting) bitten += ENEMIES[e.kind].bite * dt;
  const front = fighting[0];
  if (front) hurtOverTime(s, front, q.dps * dt, events, q.rune);
  return bitten;
}

/** Melee lands as small ticks; damage events are only reported once a whole point has built up. */
function hurtOverTime(s: TdState, e: Enemy, amount: number, events: TdEvent[], rune: number | null): void {
  if (e.ward !== null && rune === e.ward) {
    hurt(s, e, amount, true, events, rune);
    return;
  }
  e.hp -= e.ward !== null ? amount * 0.45 : amount;
}

export function updateSquads(s: TdState, dt: number, events: TdEvent[]): void {
  for (const e of s.enemies) e.blocked = false;
  for (const q of s.squads) {
    const tower = q.pad === null ? undefined : s.towers[q.pad];
    if (q.respawn > 0) {
      q.respawn -= dt;
      if (q.respawn <= 0 && q.pad !== null) musterSquad(s, q.pad, events);
      continue;
    }
    const slow = tower ? (towerStats(s, tower).slow ?? 0.35) : 0.35;
    q.hp -= engage(s, { ...q, slow, rune: tower?.rune ?? null }, dt, events);
    if (q.hp <= 0) {
      q.respawn = SQUAD_RESPAWN;
      events.push({ type: 'squadFall', pad: q.pad ?? -1, x: q.x, y: q.y });
    }
  }
  const k = s.knights;
  if (!k) return;
  k.timeLeft -= dt;
  k.hp -= engage(s, { x: k.x, y: k.y, hold: 6, dps: KNIGHTS.dps, hp: k.hp, slow: 0.5, rune: null }, dt, events);
  if (k.hp <= 0 || k.timeLeft <= 0) {
    events.push({ type: 'knightsFall', x: k.x, y: k.y });
    s.knights = null;
  }
}
