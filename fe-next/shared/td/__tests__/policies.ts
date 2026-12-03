import { BUILDABLE, RUNE_COST } from '../config';
import { answerWord, build, buildCost, callWave, hone, honeCost, questionDue, reinforce, step, takeBoon, upgrade, upgradeCost, DT } from '../engine';
import { PADS } from '../map';
import { currentWard, inscribe, runeChoices, strikeTarget } from '../runes';
import type { Boon, Branch, TdState, TowerKind } from '../types';

export type Policy = (s: TdState) => void;

export const idle: Policy = () => {};

/** Spams the cheapest tower on every free pad, never upgrades, never touches runes or strikes. */
export const naive = (): Policy => (s) => {
  if (s.offer) takeBoon(s, 0);
  const free = PADS.find((p) => !s.towers[p.id]);
  const cheapest = [...BUILDABLE].sort((a, b) => buildCost(s, a) - buildCost(s, b))[0]!;
  if (free) build(s, free.id, cheapest);
};

/** A first-timer: cheapest tower on the first free pad, then upgrades whatever is cheapest; no combos, runes or strikes. */
export const beginner = (): Policy => (s) => {
  if (s.offer) takeBoon(s, 0);
  const free = PADS.find((p) => !s.towers[p.id]);
  const kinds: TowerKind[] = ['arrow', 'cannon', 'arrow', 'frost', 'mage'];
  if (free && build(s, free.id, kinds[free.id % kinds.length]!)) return;
  const towers = Object.values(s.towers).filter((t): t is NonNullable<typeof t> => !!t && t.tier < 3);
  const next = towers.sort((a, b) => (upgradeCost(a) ?? 1e9) - (upgradeCost(b) ?? 1e9))[0];
  if (next) upgrade(s, next.pad, 0);
};

/** Opening built for combos: frost next to arrow and cannon, barracks rallying the cannon, mage beside both. */
const OPENING: Array<[number, TowerKind | 'up']> = [
  [0, 'arrow'], [3, 'frost'], [5, 'cannon'], [0, 'up'], [4, 'barracks'], [5, 'up'], [3, 'up'],
  [7, 'mage'], [2, 'arrow'], [7, 'up'], [6, 'cannon'], [1, 'arrow'],
];
const BRANCH: Record<TowerKind, Branch> = { arrow: 1, cannon: 0, frost: 0, mage: 0, barracks: 0 };
const BOON_ORDER: Boon[] = ['sharpshot', 'scholar', 'masonry', 'tithe', 'quartermaster', 'bulwark'];
const RUNE_PADS = [0, 3, 5];

/**
 * A strategic player: a combo-minded opening, branch upgrades, reacts to the tunnel by covering it,
 * and with `lesson` reads each ward and inscribes the matching word, then calls rune strikes for bosses.
 * `knows` is the share of ward meanings it recognises (1 = knows every word).
 */
export const strategic = ({ lesson, knows = 1, hones = true }: { lesson: boolean; knows?: number; hones?: boolean }): Policy => {
  let done = 0;
  return (s) => {
    if (s.offer) takeBoon(s, s.offer.findIndex((b) => b === BOON_ORDER.find((o) => s.offer!.includes(o))));
    if (lesson) useRunes(s, knows);
    if (s.shortcut && !s.towers[1] && build(s, 1, 'mage')) return;
    const next = OPENING[done];
    if (next) {
      const [pad, what] = next;
      const t = s.towers[pad];
      const ok = what === 'up' ? upgrade(s, pad, t ? BRANCH[t.kind] : 0) : build(s, pad, what);
      if (ok || (what === 'up' && (!t || t.tier >= 3)) || (what !== 'up' && t)) done += 1;
      return;
    }
    const towers = Object.values(s.towers).filter((t): t is NonNullable<typeof t> => !!t && t.tier < 3);
    const cheapest = towers.sort((a, b) => (upgradeCost(a, BRANCH[a.kind]) ?? 1e9) - (upgradeCost(b, BRANCH[b.kind]) ?? 1e9))[0];
    if (cheapest) upgrade(s, cheapest.pad, BRANCH[cheapest.kind]);
    else {
      const free = PADS.find((p) => !s.towers[p.id]);
      if (free) build(s, free.id, 'mage');
      else if (hones) {
        const next = Object.values(s.towers).sort((a, b) => (honeCost(a) ?? 1e9) - (honeCost(b) ?? 1e9))[0];
        if (next) hone(s, next.pad);
      }
    }
  };
};

const knowsWord = (s: TdState, word: number, knows: number) => ((word * 7919 + s.seed * 31) % 100) / 100 < knows;

function useRunes(s: TdState, knows: number): void {
  const ward = currentWard(s);
  if (ward !== null) {
    for (const pad of RUNE_PADS) {
      const t = s.towers[pad];
      if (!t || t.rune === ward || s.gold < RUNE_COST + 60) continue;
      const choices = runeChoices(s, pad);
      const word = knowsWord(s, ward, knows) ? ward : choices.find((c) => c !== ward)!;
      if (t.rune !== word) inscribe(s, pad, word);
    }
  }
  if (questionDue(s)) {
    const target = strikeTarget(s);
    if (target && target.ward !== null) answerWord(s, knowsWord(s, target.ward, knows), target.ward);
  }
  if (s.reinforcementReady) reinforce(s, s.enemies.some((e) => e.maxHp > 2000) ? 'meteor' : 'knights');
}

export function simulate(policy: Policy, s: TdState, maxSeconds = 2400) {
  callWave(s);
  for (let i = 0; i < maxSeconds / DT && s.phase !== 'won' && s.phase !== 'lost'; i++) {
    if (i % 15 === 0) policy(s);
    step(s);
  }
  return s;
}
