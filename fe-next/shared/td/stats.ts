import { HONE, TOWERS } from './config';
import { NEIGHBOURS } from './map';
import type { ComboId, TdState, Tower, TowerKind, TowerTier } from './types';

const pairKey = (a: TowerKind, b: TowerKind) => [a, b].sort().join('|');

/** Neighbouring towers work together. Barracks rally any neighbour; two of a kind drill. */
const PAIRS: Record<string, ComboId> = {
  [pairKey('arrow', 'frost')]: 'iceArrows',
  [pairKey('arrow', 'mage')]: 'runedArrows',
  [pairKey('arrow', 'cannon')]: 'spotter',
  [pairKey('cannon', 'frost')]: 'shatter',
  [pairKey('cannon', 'mage')]: 'firestorm',
  [pairKey('frost', 'mage')]: 'storm',
};

export function comboOf(a: TowerKind, b: TowerKind): ComboId {
  if (a === 'barracks' || b === 'barracks') return 'rally';
  if (a === b) return 'drill';
  return PAIRS[pairKey(a, b)]!;
}

export interface ActiveCombo {
  id: ComboId;
  with: number;
}

/** Combos a tower of `kind` on `pad` forms with the towers already standing next to it. */
export function combosAt(s: Pick<TdState, 'towers'>, pad: number, kind: TowerKind): ActiveCombo[] {
  return (NEIGHBOURS[pad] ?? []).flatMap((n) => {
    const other = s.towers[n];
    return other ? [{ id: comboOf(kind, other.kind), with: n }] : [];
  });
}

export const tierSpec = (t: Pick<Tower, 'kind' | 'tier' | 'branch'>): TowerTier =>
  t.tier === 3 ? TOWERS[t.kind].branches[t.branch ?? 0] : TOWERS[t.kind].tiers[t.tier - 1]!;

export interface Stats extends TowerTier {
  pierce: boolean;
  shatter: boolean;
  combos: ComboId[];
}

/** A tower's live numbers: tier or branch, then combos with neighbours, boons and the wave's map event. */
export function towerStats(s: TdState, t: Tower): Stats {
  const base = tierSpec(t);
  const combos = combosAt(s, t.pad, t.kind).map((c) => c.id);
  const has = (id: ComboId) => combos.includes(id);
  const k = t.kind;
  const st: Stats = { ...base, pierce: TOWERS[k].pierce, shatter: false, combos };
  if (has('drill')) st.rate *= 1.15;
  if (k === 'arrow' && has('iceArrows')) {
    st.slow = Math.max(st.slow ?? 0, 0.25);
    st.slowSeconds = 1;
  }
  if (k === 'arrow' && has('runedArrows')) st.pierce = true;
  if (has('spotter')) st.range *= k === 'cannon' ? 1.2 : 1.1;
  if (k === 'cannon' && has('shatter')) st.shatter = true;
  if (has('firestorm')) {
    if (k === 'cannon' && st.splash) st.splash *= 1.3;
    if (k === 'mage') st.damage *= 1.15;
  }
  if (has('storm')) {
    if (k === 'mage') st.range *= 1.15;
    if (k === 'frost' && st.slow) st.slow = Math.min(0.75, st.slow + 0.1);
  }
  if (has('rally')) {
    if (k === 'barracks') st.soldierHp = (st.soldierHp ?? 0) * 1.3;
    else st.damage *= 1.1;
  }
  if (t.rank) {
    st.damage *= 1 + t.rank * HONE.damage;
    if (st.soldierHp) st.soldierHp *= 1 + t.rank * HONE.soldierHp;
  }
  if (s.boons.includes('sharpshot')) st.damage *= 1.15;
  if (k === 'barracks' && s.boons.includes('masonry')) st.soldierHp = (st.soldierHp ?? 0) * 1.5;
  if (s.plan[s.wave - 1]?.event === 'fog' && s.phase === 'wave') st.range *= 0.85;
  return st;
}
