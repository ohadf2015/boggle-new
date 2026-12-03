import { BOSS_ABILITY, isBoss } from './config';
import { PADS, TUNNEL_START, pointAt } from './map';
import type { BossKind, Enemy, TdEvent, TdState } from './types';

type Spawner = (s: TdState, kind: 'swarm', at?: { dist: number; route: 0 | 1 }) => Enemy;

const padsNear = (s: TdState, e: Enemy, reach: number) =>
  PADS.filter((p) => s.towers[p.id] && (p.x - e.x) ** 2 + (p.y - e.y) ** 2 <= reach * reach).map((p) => p.id);

/**
 * Each boss bends the battlefield its own way: the king calls in a swarm, the golem's stomp knocks
 * nearby towers out, the witch freezes towers and heals her escort, and the tunneler digs a shortcut
 * that every later enemy may take.
 */
export function updateBosses(s: TdState, dt: number, events: TdEvent[], spawn: Spawner): void {
  for (const e of [...s.enemies]) {
    if (e.hp <= 0 || !isBoss(e.kind) || s.frozenFor > 0) continue;
    const kind = e.kind as BossKind;
    if (kind === 'tunneler') {
      if (!s.shortcut && e.route === 0 && e.dist >= TUNNEL_START) {
        s.shortcut = true;
        e.route = 1;
        Object.assign(e, pointAt(e.dist, 1));
        events.push({ type: 'bossAbility', ability: 'tunnel', x: e.x, y: e.y, pads: [] });
      }
      continue;
    }
    e.abilityIn -= dt;
    if (e.abilityIn > 0 || e.y < 0) continue;
    const spec = BOSS_ABILITY[kind];
    e.abilityIn = spec.every;
    if (kind === 'king') {
      for (let i = 0; i < BOSS_ABILITY.king.summon; i++) spawn(s, 'swarm', { dist: Math.max(0, e.dist - 10 - i * 8), route: e.route });
      events.push({ type: 'bossAbility', ability: 'summon', x: e.x, y: e.y, pads: [] });
    } else if (kind === 'golem') {
      const pads = padsNear(s, e, BOSS_ABILITY.golem.reach);
      for (const p of pads) s.towers[p]!.stunned = BOSS_ABILITY.golem.stun;
      for (const q of s.squads) if ((q.x - e.x) ** 2 + (q.y - e.y) ** 2 <= BOSS_ABILITY.golem.reach ** 2) q.hp = Math.min(q.hp, 1);
      events.push({ type: 'bossAbility', ability: 'stomp', x: e.x, y: e.y, pads });
    } else {
      const pads = padsNear(s, e, BOSS_ABILITY.witch.reach);
      for (const p of pads) s.towers[p]!.stunned = BOSS_ABILITY.witch.stun;
      for (const o of s.enemies) {
        if (o.hp > 0 && (o.x - e.x) ** 2 + (o.y - e.y) ** 2 <= BOSS_ABILITY.witch.reach ** 2) o.hp = Math.min(o.maxHp, o.hp + o.maxHp * BOSS_ABILITY.witch.heal);
      }
      events.push({ type: 'bossAbility', ability: 'frostNova', x: e.x, y: e.y, pads });
    }
  }
}
