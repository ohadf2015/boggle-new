import { FREEZE_SECONDS, GOLD_DROP, KNIGHTS, METEOR } from './config';
import { hurt } from './combat';
import { PATH_LENGTH, pointAt } from './map';
import type { Point, ReinforcementKind, TdEvent, TdState } from './types';

const onField = (s: TdState) => s.enemies.filter((e) => e.hp > 0 && e.y >= 0);

/** The meteor falls on the enemy with the most others around it; ties go to the one closest to the castle. */
function meteorSpot(s: TdState): Point | null {
  const field = onField(s);
  let best: { at: Point; count: number; dist: number } | null = null;
  for (const e of field) {
    const count = field.filter((o) => (o.x - e.x) ** 2 + (o.y - e.y) ** 2 <= METEOR.radius ** 2).length;
    if (!best || count > best.count || (count === best.count && e.dist > best.dist)) best = { at: { x: e.x, y: e.y }, count, dist: e.dist };
  }
  return best?.at ?? null;
}

export function launchReinforcement(s: TdState, kind: ReinforcementKind, events: TdEvent[]): void {
  if (kind === 'gold') {
    s.gold += GOLD_DROP;
    events.push({ type: 'goldDrop', amount: GOLD_DROP });
  } else if (kind === 'freeze') {
    s.frozenFor = FREEZE_SECONDS;
    events.push({ type: 'freeze' });
  } else if (kind === 'meteor') {
    const at = meteorSpot(s) ?? pointAt(PATH_LENGTH * 0.5);
    s.meteor = { ...at, in: METEOR.delay };
    events.push({ type: 'meteorFalling', x: at.x, y: at.y, seconds: METEOR.delay });
  } else {
    const lead = Math.max(0, ...s.enemies.filter((e) => e.hp > 0).map((e) => e.dist));
    const dist = Math.min(PATH_LENGTH - 30, lead + KNIGHTS.ahead);
    s.knights = { ...pointAt(dist), dist, hp: KNIGHTS.hp, maxHp: KNIGHTS.hp, timeLeft: KNIGHTS.seconds };
    events.push({ type: 'knights', x: s.knights.x, y: s.knights.y });
  }
}

export function updateReinforcements(s: TdState, dt: number, events: TdEvent[]): void {
  if (s.meteor) {
    s.meteor.in -= dt;
    if (s.meteor.in <= 0) {
      const { x, y } = s.meteor;
      events.push({ type: 'meteor', x, y });
      for (const e of onField(s)) {
        if ((e.x - x) ** 2 + (e.y - y) ** 2 <= METEOR.radius ** 2) hurt(s, e, METEOR.damage, true, events, e.ward);
      }
      s.meteor = null;
    }
  }
}
