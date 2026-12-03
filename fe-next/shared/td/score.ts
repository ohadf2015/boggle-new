import { DIFFICULTY } from './config';
import { PADS, SHORTCUT_PATH } from './map';
import { towerStats } from './stats';
import type { BossKind, Difficulty, TdState } from './types';

/**
 * Score points per category. Efficiency rewards threat removed per gold actually committed
 * (selling losses count as spent), and gold left idle at wave starts is deducted, so neither
 * hoarding nor churning through the hone sink pays.
 */
export const SCORE = {
  perWave: 300,
  victory: 2500,
  perLife: 60,
  perBoss: 500,
  perWardBreak: 10,
  wardBreakCap: 800,
  perStrikeRight: 250,
  perStrikeWrong: 150,
  perCombo: 100,
  efficiencyMax: 2000,
  /** hp removed per gold committed that earns the full efficiency points */
  efficiencyRef: 25,
  speedCap: 600,
  idleRate: 0.25,
  idleCap: 1500,
};

export type ScoreLineId = 'waves' | 'victory' | 'lives' | 'bosses' | 'lesson' | 'combos' | 'efficiency' | 'speed' | 'idle';
export interface ScoreLine {
  id: ScoreLineId;
  points: number;
}

export type TierId = 'bronze' | 'silver' | 'gold' | 'legend';
export const TIERS: ReadonlyArray<{ id: TierId; min: number }> = [
  { id: 'bronze', min: 0 },
  { id: 'silver', min: 5000 },
  { id: 'gold', min: 11000 },
  { id: 'legend', min: 17000 },
];

export const tierOf = (total: number) => [...TIERS].reverse().find((t) => total >= t.min) ?? TIERS[0]!;

export interface RunScore {
  total: number;
  lines: ScoreLine[];
  tier: TierId;
  won: boolean;
  /** waves cleared */
  waves: number;
  difficulty: Difficulty;
}

export function scoreRun(s: TdState): RunScore {
  const st = s.stats;
  const won = s.phase === 'won';
  const waves = won ? s.plan.length : Math.max(0, s.wave - 1);
  const committed = Math.max(0, st.spent - st.refunded);
  const ratio = committed > 0 ? st.hpKilled / committed : 0;
  const lines: ScoreLine[] = [
    { id: 'waves', points: waves * SCORE.perWave },
    { id: 'victory', points: won ? SCORE.victory : 0 },
    { id: 'lives', points: won ? s.lives * SCORE.perLife : 0 },
    { id: 'bosses', points: st.bossKills * SCORE.perBoss },
    {
      id: 'lesson',
      points: Math.max(0, Math.min(SCORE.wardBreakCap, st.wardBreaks * SCORE.perWardBreak) + st.strikesRight * SCORE.perStrikeRight - st.strikesWrong * SCORE.perStrikeWrong),
    },
    { id: 'combos', points: st.combos.length * SCORE.perCombo },
    { id: 'efficiency', points: Math.round(SCORE.efficiencyMax * Math.min(1, ratio / SCORE.efficiencyRef)) },
    { id: 'speed', points: Math.min(SCORE.speedCap, Math.round(st.earlyGold)) },
    { id: 'idle', points: -Math.min(SCORE.idleCap, Math.round(st.idleGold * SCORE.idleRate)) },
  ];
  const total = Math.max(0, Math.round(lines.reduce((a, l) => a + l.points, 0) * DIFFICULTY[s.difficulty].score));
  return { total, lines, tier: tierOf(total).id, won, waves, difficulty: s.difficulty };
}

export type DefeatReason = { kind: 'boss'; boss: BossKind } | { kind: 'leaks' };
export type DefeatTip = 'tunnel' | 'spend' | 'upgrade' | 'runes' | 'barracks' | 'combo';

const tunnelMid = (() => {
  const pts = SHORTCUT_PATH.filter((p) => Math.abs(p.x - 450) < 40 && p.y <= 450);
  const n = Math.max(1, pts.length);
  return { x: pts.reduce((a, p) => a + p.x, 0) / n, y: pts.reduce((a, p) => a + p.y, 0) / n };
})();

/** Why the run was lost, and the one change most likely to help next time. */
export function defeatAdvice(s: TdState): { reason: DefeatReason; tip: DefeatTip } {
  const towers = Object.values(s.towers).filter((t): t is NonNullable<typeof t> => !!t);
  const reason: DefeatReason = s.stats.breach ? { kind: 'boss', boss: s.stats.breach } : { kind: 'leaks' };
  const covers = (t: (typeof towers)[number]) => Math.hypot(PADS[t.pad]!.x - tunnelMid.x, PADS[t.pad]!.y - tunnelMid.y) <= towerStats(s, t).range + 20;
  let tip: DefeatTip = 'combo';
  if (s.shortcut && !towers.some(covers)) tip = 'tunnel';
  else if (s.stats.idleGold > 1000) tip = 'spend';
  else if (!towers.some((t) => t.tier >= 2)) tip = 'upgrade';
  else if (s.lexicon >= 3 && s.stats.wardBreaks === 0) tip = 'runes';
  else if (!towers.some((t) => t.kind === 'barracks')) tip = 'barracks';
  return { reason, tip };
}

/** The most points a strong run takes from each skill line, to say where a run fell shortest. */
const LINE_MAX: Partial<Record<ScoreLineId, number>> = {
  lesson: SCORE.wardBreakCap + 6 * SCORE.perStrikeRight,
  combos: 5 * SCORE.perCombo,
  efficiency: SCORE.efficiencyMax,
  speed: SCORE.speedCap,
};

/** The skill line with the biggest shortfall: what the player should try next time. */
export function weakestLine(r: RunScore): ScoreLineId {
  let worst: ScoreLineId = 'efficiency';
  let gap = -Infinity;
  for (const l of r.lines) {
    const miss = l.id === 'idle' ? -l.points * 1.5 : LINE_MAX[l.id] === undefined ? -Infinity : LINE_MAX[l.id]! - l.points;
    if (miss > gap) {
      gap = miss;
      worst = l.id;
    }
  }
  return worst;
}
