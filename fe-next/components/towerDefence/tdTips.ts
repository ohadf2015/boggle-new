import { isBoss, TOWERS } from '@/shared/td/config';
import { buildCost, upgradeCost } from '@/shared/td/engine';
import { NEIGHBOURS, PADS } from '@/shared/td/map';
import { currentWard } from '@/shared/td/runes';
import type { TdState } from '@/shared/td/types';
import type { KeyValueStore } from './tdBoard';

/** In the order a new player meets them. */
export const TIPS = ['build', 'combo', 'upgrade', 'barracks', 'ward', 'strike', 'branch', 'boss'] as const;
export type TipId = (typeof TIPS)[number];
export type TipTarget = { pad: number } | { ui: 'ward' | 'strike' } | { enemy: number };
export interface Tip {
  id: TipId;
  target: TipTarget;
}

/** The pad that covers the most road early on: where a first tower does the most good. */
export const FIRST_PAD = 0;

const towersOf = (s: TdState) => Object.values(s.towers).filter((t): t is NonNullable<typeof t> => !!t);
const cheapest = (s: TdState) => Math.min(...(['arrow', 'frost'] as const).map((k) => buildCost(s, k)));

/** A boss is pointed at once it is well onto the map, below the tip bubble and past its entrance. */
export const BOSS_TIP_DIST = 260;

/** The one tip that matters right now, or null. Each tip shows once per device. */
export function dueTip(s: TdState, seen: ReadonlySet<TipId>, ctx: { strikeReady: boolean }): Tip | null {
  if (s.phase !== 'prep' && s.phase !== 'wave') return null;
  const towers = towersOf(s);
  const lesson = s.lexicon >= 3;
  const check: Record<TipId, () => TipTarget | null> = {
    build: () => (towers.length === 0 ? { pad: s.towers[FIRST_PAD] ? PADS.find((p) => !s.towers[p.id])!.id : FIRST_PAD } : null),
    combo: () => {
      if (towers.length !== 1 || s.gold < cheapest(s)) return null;
      const free = NEIGHBOURS[towers[0]!.pad]!.find((n) => !s.towers[n]);
      return free === undefined ? null : { pad: free };
    },
    upgrade: () => {
      const t = towers.find((x) => x.tier === 1 && s.gold >= (upgradeCost(x) ?? Infinity));
      return t ? { pad: t.pad } : null;
    },
    barracks: () => {
      if (s.wave < 2 || towers.some((t) => t.kind === 'barracks') || s.gold < TOWERS.barracks.tiers[0].cost) return null;
      const free = PADS.find((p) => !s.towers[p.id]);
      return free ? { pad: free.id } : null;
    },
    ward: () => (lesson && towers.length > 0 && currentWard(s) !== null ? { ui: 'ward' } : null),
    strike: () => (lesson && ctx.strikeReady ? { ui: 'strike' } : null),
    branch: () => {
      const t = towers.find((x) => x.tier === 2 && s.gold >= Math.min(upgradeCost(x, 0) ?? Infinity, upgradeCost(x, 1) ?? Infinity));
      return t ? { pad: t.pad } : null;
    },
    boss: () => {
      const b = s.enemies.find((e) => isBoss(e.kind) && e.hp > 0 && e.dist > BOSS_TIP_DIST);
      return b ? { enemy: b.id } : null;
    },
  };
  for (const id of TIPS) {
    if (seen.has(id)) continue;
    const target = check[id]();
    if (target) return { id, target };
  }
  return null;
}

/** True once the player has done what the tip was asking for. */
export function tipDone(tip: Tip, s: TdState): boolean {
  const t = 'pad' in tip.target ? s.towers[tip.target.pad] : undefined;
  switch (tip.id) {
    case 'build':
    case 'combo':
      return !!t;
    case 'barracks':
      return t?.kind === 'barracks';
    case 'upgrade':
      return (t?.tier ?? 1) >= 2;
    case 'branch':
      return (t?.tier ?? 2) >= 3;
    case 'ward':
      return towersOf(s).some((x) => x.rune !== null && x.rune === currentWard(s));
    case 'boss':
      return !s.enemies.some((e) => 'enemy' in tip.target && e.id === tip.target.enemy);
    default:
      return false;
  }
}

export const TIPS_KEY = 'td-tips-v1';

/** Which tips this device has seen. Survives corrupt data and storage that refuses access. */
export function tipStore(store: KeyValueStore | null) {
  let seen: Set<TipId> | null = null;
  const load = () => {
    if (seen) return seen;
    try {
      const raw: unknown = JSON.parse(store?.getItem(TIPS_KEY) ?? '[]');
      seen = new Set(Array.isArray(raw) ? raw.filter((x): x is TipId => (TIPS as readonly unknown[]).includes(x)) : []);
    } catch {
      seen = new Set();
    }
    return seen;
  };
  const save = () => {
    try {
      store?.setItem(TIPS_KEY, JSON.stringify([...load()]));
    } catch {
      // the tip still counts as seen for this session
    }
  };
  return {
    seen: () => new Set(load()),
    mark(id: TipId) {
      load().add(id);
      save();
    },
    reset() {
      seen = new Set();
      save();
    },
  };
}
