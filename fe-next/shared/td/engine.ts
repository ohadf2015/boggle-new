/**
 * Word Siege tower defence: a deterministic fixed-step simulation with no clock or DOM. Randomness comes
 * from a seeded generator stored in the state, so a seed replays the same run.
 * `step` advances one tick in place and returns what happened, for the renderer to animate.
 */
import {
  BETWEEN_WAVES, BOONS, DIFFICULTY, EARLY_BONUS_PER_SECOND, ELITE_HP, ELITE_SPEED, ENEMIES, FIRST_WAVE_DELAY, METER_GROWTH, METER_MAX,
  HONE, IDLE_ALLOWANCE, OFFER_AFTER, SELL_REFUND, START_GOLD, START_LIVES, TITHE_GOLD, TOWERS, WRONG_LOCK_SECONDS, WRONG_METER_KEEP, bossHpScale, isBoss, waveHpScale, waveIncome,
} from './config';
import { charge, fireTowers, moveProjectiles, tickEffects } from './combat';
import { updateBosses } from './bosses';
import { PADS, hash01, laneAt, routeLength } from './map';
import { launchReinforcement, updateReinforcements } from './reinforce';
import { combosAt } from './stats';
import { mixSeed, nextRandom, pick, shuffle } from './rng';
import { unravel } from './runes';
import { musterSquad, updateSquads } from './squads';
import type { Boon, Branch, Difficulty, Elite, Enemy, EnemyKind, ReinforcementKind, Spawn, TdEvent, TdState, Tower, TowerKind, WavePlan } from './types';
import { planWaves } from './waves';

export const DT = 1 / 60;

export function createGame({ seed = 1, words = 0, difficulty = 'normal' }: { seed?: number; words?: number; difficulty?: Difficulty } = {}): TdState {
  const rng = { rng: mixSeed(seed) };
  const plan = planWaves(rng, words >= 3 ? words : 0);
  return {
    seed: seed | 0,
    rng: rng.rng,
    difficulty,
    lexicon: words >= 3 ? words : 0,
    plan,
    time: 0,
    phase: 'prep',
    gold: START_GOLD + DIFFICULTY[difficulty].gold,
    lives: START_LIVES + DIFFICULTY[difficulty].lives,
    wave: 0,
    nextWaveIn: FIRST_WAVE_DELAY,
    spawnQueue: [],
    waveClock: 0,
    enemies: [],
    towers: {},
    projectiles: [],
    squads: [],
    shortcut: false,
    boons: [],
    offer: null,
    meter: 0,
    meterMax: METER_MAX,
    meterLockedFor: 0,
    reinforcementReady: false,
    frozenFor: 0,
    knights: null,
    meteor: null,
    nextId: 1,
    stats: { spent: 0, refunded: 0, kills: 0, bossKills: 0, hpKilled: 0, wardBreaks: 0, strikesRight: 0, strikesWrong: 0, idleGold: 0, earlyGold: 0, combos: [], breach: null },
  };
}

const ELITES: Elite[] = ['armoured', 'swift', 'regen'];

export function spawnEnemy(s: TdState, kind: EnemyKind, at: { dist: number; route: 0 | 1 } = { dist: 0, route: 0 }): Enemy {
  const spec = ENEMIES[kind];
  const boss = isBoss(kind);
  const scale = (boss ? bossHpScale : waveHpScale)(Math.max(1, s.wave));
  const hp = Math.round(spec.hp * scale * DIFFICULTY[s.difficulty].hp);
  const id = s.nextId++;
  const lane = (hash01(id) - 0.5) * (boss ? 8 : kind === 'swarm' ? 34 : 24);
  const pace = 0.92 + 0.16 * hash01(id * 7 + 3);
  const e: Enemy = {
    id, kind, hp, maxHp: hp, dist: at.dist, route: at.route, ...laneAt(at.dist, lane, at.route), slow: 0, slowFor: 0, blocked: false, lane, pace,
    elite: null, ward: null, burn: 0, burnFor: 0, shredFor: 0, stunFor: 0, abilityIn: 4,
  };
  s.enemies.push(e);
  return e;
}

/** Wave spawns draw their route, elite and ward from the run's generator. */
function spawnFromPlan(s: TdState, kind: EnemyKind): Enemy {
  const plan = s.plan[s.wave - 1];
  const route: 0 | 1 = s.shortcut && kind !== 'king' && nextRandom(s) < 0.5 ? 1 : 0;
  const e = spawnEnemy(s, kind, { dist: 0, route });
  if (!plan || isBoss(kind)) {
    if (plan) e.ward = plan.ward;
    return e;
  }
  if (nextRandom(s) < plan.eliteShare) {
    e.elite = pick(s, ELITES);
    e.hp = e.maxHp = Math.round(e.maxHp * ELITE_HP);
  }
  if (plan.ward !== null && (e.elite || nextRandom(s) < plan.wardShare)) e.ward = plan.ward;
  return e;
}

function waveSpawns(s: TdState, plan: WavePlan | undefined): Spawn[] {
  const out: Spawn[] = [];
  const rush = plan?.event === 'rush' ? 0.7 : 1;
  for (const g of plan?.groups ?? []) {
    let at = g.delay ?? 0;
    for (let i = 0; i < g.count; i++) {
      out.push({ kind: g.kind, at });
      at += g.every * rush * (0.6 + 0.8 * nextRandom(s));
    }
  }
  return out.sort((a, b) => a.at - b.at);
}

export const nextWavePreview = (s: TdState): WavePlan | null => s.plan[s.wave] ?? null;
export const currentPlan = (s: TdState): WavePlan | null => s.plan[s.wave - 1] ?? null;
export const waveCount = (s: TdState) => s.plan.length;

function startWave(s: TdState, events: TdEvent[], bonus: number): void {
  s.wave += 1;
  s.phase = 'wave';
  s.stats.idleGold += Math.max(0, s.gold - IDLE_ALLOWANCE);
  s.stats.earlyGold += bonus;
  for (const t of Object.values(s.towers)) {
    for (const c of t ? combosAt(s, t.pad, t.kind) : []) if (!s.stats.combos.includes(c.id)) s.stats.combos.push(c.id);
  }
  s.gold += bonus + (s.wave > 1 ? waveIncome(s.wave) : 0);
  s.spawnQueue = waveSpawns(s, s.plan[s.wave - 1]);
  s.waveClock = 0;
  s.nextWaveIn = Infinity;
  events.push({ type: 'waveStart', wave: s.wave, bonus });
}

export const earlyBonus = (s: TdState) => (Number.isFinite(s.nextWaveIn) ? Math.ceil(s.nextWaveIn) * EARLY_BONUS_PER_SECOND : 0);
const playing = (s: TdState) => s.phase === 'prep' || s.phase === 'wave';

export function callWave(s: TdState, events: TdEvent[] = []): boolean {
  if (!playing(s) || s.wave >= s.plan.length || !Number.isFinite(s.nextWaveIn)) return false;
  startWave(s, events, earlyBonus(s));
  return true;
}

export const buildCost = (s: TdState, kind: TowerKind) => Math.round(TOWERS[kind].tiers[0].cost * (s.boons.includes('quartermaster') ? 0.85 : 1));

export function build(s: TdState, pad: number, kind: TowerKind, events: TdEvent[] = []): boolean {
  const cost = buildCost(s, kind);
  if (!playing(s) || !PADS[pad] || s.towers[pad] || s.gold < cost) return false;
  s.gold -= cost;
  s.stats.spent += cost;
  s.towers[pad] = { pad, kind, tier: 1, branch: null, spent: cost, cooldown: 0, aim: Math.PI / 2, rune: null, stunned: 0, shots: 0, rank: 0 };
  if (kind === 'barracks') musterSquad(s, pad, events);
  return true;
}

/** Tier 2 is one price; tier 3 forks into two specialisations with their own price. */
export const upgradeCost = (t: Tower | undefined, branch: Branch = 0) => {
  if (!t || t.tier >= 3) return null;
  return t.tier === 1 ? TOWERS[t.kind].tiers[1].cost : TOWERS[t.kind].branches[branch].cost;
};

export function upgrade(s: TdState, pad: number, branch: Branch = 0, events: TdEvent[] = []): boolean {
  const t = s.towers[pad];
  const cost = upgradeCost(t, branch);
  if (!playing(s) || !t || cost === null || s.gold < cost) return false;
  s.gold -= cost;
  s.stats.spent += cost;
  t.spent += cost;
  if (t.tier === 2) t.branch = branch;
  t.tier = (t.tier + 1) as 2 | 3;
  if (t.kind === 'barracks') musterSquad(s, pad, events);
  return true;
}

export const honeCost = (t: Tower | undefined) =>
  !t || t.tier < 3 || t.rank >= HONE.maxRank ? null : Math.round(HONE.base * HONE.growth ** t.rank);

/** Spend surplus gold on a maxed tower: another rank of damage, at a rising price. */
export function hone(s: TdState, pad: number, events: TdEvent[] = []): boolean {
  const t = s.towers[pad];
  const cost = honeCost(t);
  if (!playing(s) || !t || cost === null || s.gold < cost) return false;
  s.gold -= cost;
  s.stats.spent += cost;
  t.spent += cost;
  t.rank += 1;
  if (t.kind === 'barracks') musterSquad(s, pad, events);
  events.push({ type: 'hone', pad, rank: t.rank });
  return true;
}

export const sellValue = (t: Tower | undefined) => Math.floor((t?.spent ?? 0) * SELL_REFUND);

export function sell(s: TdState, pad: number): boolean {
  if (!playing(s) || !s.towers[pad]) return false;
  s.gold += sellValue(s.towers[pad]);
  s.stats.refunded += sellValue(s.towers[pad]);
  delete s.towers[pad];
  s.squads = s.squads.filter((q) => q.pad !== pad);
  return true;
}

export function takeBoon(s: TdState, index: number): boolean {
  const boon = s.offer?.[index];
  if (!boon || !playing(s)) return false;
  s.offer = null;
  s.boons.push(boon);
  if (boon === 'tithe') s.gold += TITHE_GOLD;
  if (boon === 'bulwark') s.lives += 5;
  if (boon === 'masonry') for (const q of [...s.squads]) if (q.pad !== null) musterSquad(s, q.pad, []);
  return true;
}

/** The meter is full: the player may call a rune strike whenever they choose. */
export const questionDue = (s: TdState) => playing(s) && s.meter >= s.meterMax && !s.reinforcementReady && s.meterLockedFor <= 0;

/** A right answer earns a reinforcement and, given the word, unravels that ward on every enemy carrying it. */
export function answerWord(s: TdState, correct: boolean, word: number | null = null, events: TdEvent[] = []): boolean {
  if (!questionDue(s)) return false;
  if (correct) {
    s.stats.strikesRight += 1;
    s.reinforcementReady = true;
    if (word !== null) {
      const hit = unravel(s, word);
      s.stats.wardBreaks += hit.length;
      const at = hit[0] ?? { x: 300, y: 400 };
      events.push({ type: 'runeStrike', word, x: at.x, y: at.y });
      for (const e of hit) events.push({ type: 'wardBreak', enemy: e.id, word, x: e.x, y: e.y });
    }
  } else {
    s.stats.strikesWrong += 1;
    events.push({ type: 'strikeMiss' });
    s.meter = s.meterMax * WRONG_METER_KEEP;
    s.meterLockedFor = WRONG_LOCK_SECONDS;
  }
  return true;
}

export function reinforce(s: TdState, kind: ReinforcementKind, events: TdEvent[] = []): boolean {
  if (!s.reinforcementReady || !playing(s)) return false;
  s.reinforcementReady = false;
  s.meter = 0;
  s.meterMax += METER_GROWTH;
  launchReinforcement(s, kind, events);
  return true;
}

function walk(s: TdState, dt: number, events: TdEvent[]): void {
  for (const e of s.enemies) {
    if (e.slowFor > 0) e.slowFor -= dt;
    if (e.slowFor <= 0) e.slow = 0;
    if (s.frozenFor > 0 || e.hp <= 0 || e.blocked || e.stunFor > 0) continue;
    e.dist += ENEMIES[e.kind].speed * e.pace * (e.elite === 'swift' ? ELITE_SPEED : 1) * (1 - e.slow) * dt;
    Object.assign(e, laneAt(e.dist, e.lane, e.route));
  }
  const bounty = s.plan[s.wave - 1]?.event === 'bounty' ? 1.5 : 1;
  const survivors: Enemy[] = [];
  for (const e of s.enemies) {
    if (e.hp <= 0) {
      const spec = ENEMIES[e.kind];
      const gold = Math.round(spec.gold * bounty * (e.elite ? 2 : 1));
      s.gold += gold;
      s.stats.kills += 1;
      s.stats.hpKilled += e.maxHp;
      if (isBoss(e.kind)) s.stats.bossKills += 1;
      charge(s, spec.charge);
      events.push({ type: 'kill', enemy: e.id, kind: e.kind, gold, x: e.x, y: e.y });
    } else if (e.dist >= routeLength(e.route)) {
      const lives = isBoss(e.kind) ? s.lives : ENEMIES[e.kind].lives;
      s.lives = Math.max(0, s.lives - lives);
      events.push({ type: 'leak', kind: e.kind, lives });
      if (isBoss(e.kind)) {
        s.stats.breach = e.kind;
        events.push({ type: 'breach', kind: e.kind });
      }
    } else survivors.push(e);
  }
  s.enemies = survivors;
}

function spawnDue(s: TdState, dt: number, events: TdEvent[]): void {
  if (s.phase !== 'wave') return;
  s.waveClock += dt;
  while (s.spawnQueue.length && s.spawnQueue[0]!.at <= s.waveClock) {
    const e = spawnFromPlan(s, s.spawnQueue.shift()!.kind);
    if (isBoss(e.kind)) events.push({ type: 'boss', enemy: e.id, kind: e.kind });
  }
  if (!s.spawnQueue.length && !Number.isFinite(s.nextWaveIn) && s.wave < s.plan.length) {
    s.nextWaveIn = BETWEEN_WAVES;
    if (OFFER_AFTER.includes(s.wave)) {
      s.offer = shuffle(s, BOONS.filter((b) => !s.boons.includes(b))).slice(0, 2) as Boon[];
      events.push({ type: 'offer', boons: s.offer });
    }
  }
}

export function step(s: TdState): TdEvent[] {
  const events: TdEvent[] = [];
  if (!playing(s)) return events;
  const dt = DT;
  s.time += dt;
  const wasDue = questionDue(s);
  if (s.frozenFor > 0) s.frozenFor -= dt;
  if (s.meterLockedFor > 0) s.meterLockedFor -= dt;
  if (Number.isFinite(s.nextWaveIn)) {
    s.nextWaveIn -= dt;
    if (s.nextWaveIn <= 0) startWave(s, events, 0);
  }
  spawnDue(s, dt, events);
  updateBosses(s, dt, events, (st, kind, at) => spawnEnemy(st, kind, at));
  fireTowers(s, dt, events);
  moveProjectiles(s, dt, events);
  tickEffects(s, dt, events);
  updateReinforcements(s, dt, events);
  updateSquads(s, dt, events);
  walk(s, dt, events);
  for (const e of events) if (e.type === 'wardBreak') s.stats.wardBreaks += 1;
  if (!wasDue && questionDue(s)) events.push({ type: 'meterFull' });
  if (s.lives <= 0) {
    s.phase = 'lost';
    events.push({ type: 'lost' });
  } else if (s.wave >= s.plan.length && !s.spawnQueue.length && !s.enemies.length) {
    s.phase = 'won';
    events.push({ type: 'won' });
  }
  return events;
}
