/**
 * Word Siege rules: a co-op tower defence where every accepted word is a shot.
 * Pure and clock-injected, so the classroom server and the solo practice screen run the same game.
 */

export const SIEGE_LANES = 3;
export const SIEGE_MAX_TOWER = 3;
export const SIEGE_UPGRADE_LETTERS = 6;
const FREEZE_MS = 3000;
const TRAVEL_MS = { grunt: 28_000, brute: 36_000, king: 45_000 } as const;
const CASTLE_BITE = { grunt: 1, brute: 2, king: 3 } as const;

export type SiegeEnemyKind = keyof typeof TRAVEL_MS;
export type SiegeStatus = 'fighting' | 'won' | 'held' | 'overrun';

export interface SiegeSpawn {
  id: number;
  kind: SiegeEnemyKind;
  lane: number;
  hp: number;
  atMs: number;
}

export interface SiegeEnemy {
  id: number;
  kind: SiegeEnemyKind;
  lane: number;
  hp: number;
  maxHp: number;
  /** 0 at the gate, 1 at the castle. */
  pos: number;
}

export interface SiegeShot {
  id: number;
  username: string;
  lane: number;
  dmg: number;
  kills: number;
  lesson: boolean;
  upgraded: boolean;
}

export interface SiegeState {
  status: SiegeStatus;
  queue: SiegeSpawn[];
  enemies: SiegeEnemy[];
  total: number;
  killed: number;
  castle: number;
  castleMax: number;
  towers: number[];
  aim: Record<string, number>;
  startedAt: number;
  lastTickAt: number;
  frozenUntil: number;
  shots: SiegeShot[];
  shotSeq: number;
}

export interface SiegeView {
  status: SiegeStatus;
  castle: number;
  castleMax: number;
  total: number;
  killed: number;
  enemies: SiegeEnemy[];
  towers: number[];
  /** Players aiming at each lane. */
  aim: number[];
  frozen: boolean;
  shots: SiegeShot[];
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function seeded(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export function createSiege(input: { seed: string; students: number; roundSeconds: number; now: number }): SiegeState {
  const rand = seeded(input.seed);
  const seconds = clamp(input.roundSeconds, 30, 600);
  // Tower upgrades and lesson strikes roughly triple a class's raw letters; a lower figure leaves the field empty.
  const totalHp = 0.7 * Math.max(1, input.students) * seconds;
  const count = Math.max(4, Math.min(clamp(Math.round(seconds / 4), 8, 36), Math.ceil(totalHp / 3)));
  const unit = totalHp / (count + Math.floor(count / 5) + 3);
  let lane = Math.floor(rand() * SIEGE_LANES);
  const queue: SiegeSpawn[] = Array.from({ length: count }, (_, i) => {
    const kind: SiegeEnemyKind = i === count - 1 ? 'king' : i % 5 === 4 ? 'brute' : 'grunt';
    lane = (lane + 1 + Math.floor(rand() * (SIEGE_LANES - 1))) % SIEGE_LANES;
    const weight = kind === 'king' ? 4 : kind === 'brute' ? 2 : 1;
    return { id: i + 1, kind, lane, hp: Math.max(2, Math.round(unit * weight)), atMs: Math.round(1500 + (i * seconds * 750) / count) };
  });
  const castleMax = Math.max(6, Math.ceil(count / 3));
  return {
    status: 'fighting', queue, enemies: [], total: count, killed: 0, castle: castleMax, castleMax,
    towers: Array(SIEGE_LANES).fill(0), aim: {}, startedAt: input.now, lastTickAt: input.now, frozenUntil: 0, shots: [], shotSeq: 0,
  };
}

/** Pause support: moves every absolute time forward by `ms`. */
export function shiftSiege(s: SiegeState, ms: number): SiegeState {
  return { ...s, startedAt: s.startedAt + ms, lastTickAt: s.lastTickAt + ms, frozenUntil: s.frozenUntil ? s.frozenUntil + ms : 0 };
}

const settle = (s: SiegeState): SiegeState =>
  s.status === 'fighting' && s.queue.length === 0 && s.enemies.length === 0 ? { ...s, status: 'won' } : s;

export function tick(s: SiegeState, now: number): SiegeState {
  if (s.status !== 'fighting') return s;
  const dt = Math.max(0, now - Math.max(s.lastTickAt, s.frozenUntil));
  let castle = s.castle;
  const enemies: SiegeEnemy[] = [];
  for (const e of s.enemies) {
    const pos = e.pos + dt / TRAVEL_MS[e.kind];
    if (pos >= 1) castle -= CASTLE_BITE[e.kind];
    else enemies.push({ ...e, pos });
  }
  const queue = [...s.queue];
  while (queue.length && queue[0]!.atMs <= now - s.startedAt) {
    const { atMs: _atMs, ...spawn } = queue.shift()!;
    enemies.push({ ...spawn, maxHp: spawn.hp, pos: 0 });
  }
  const next = { ...s, castle: Math.max(0, castle), enemies, queue, lastTickAt: now };
  return castle <= 0 ? { ...next, status: 'overrun' } : settle(next);
}

export function setAim(s: SiegeState, username: string, lane: number): SiegeState {
  if (!Number.isInteger(lane) || lane < 0 || lane >= SIEGE_LANES) return s;
  return { ...s, aim: { ...s.aim, [username]: lane } };
}

const front = (enemies: SiegeEnemy[], lane?: number): SiegeEnemy | undefined =>
  enemies.filter((e) => lane === undefined || e.lane === lane).sort((a, b) => b.pos - a.pos || a.id - b.id)[0];

/** Damage the front of a lane; whatever is left over rolls into the next enemy behind. */
function volley(enemies: SiegeEnemy[], lane: number, dmg: number): { enemies: SiegeEnemy[]; kills: number } {
  let left = dmg;
  let kills = 0;
  let out = enemies;
  while (left > 0) {
    const target = front(out, lane);
    if (!target) break;
    const dealt = Math.min(left, target.hp);
    left -= dealt;
    if (dealt === target.hp) {
      kills += 1;
      out = out.filter((e) => e.id !== target.id);
    } else {
      out = out.map((e) => (e.id === target.id ? { ...e, hp: e.hp - dealt } : e));
    }
  }
  return { enemies: out, kills };
}

export function shoot(
  s: SiegeState,
  input: { username: string; word: string; fromLesson?: boolean; now: number },
): { state: SiegeState; shot: SiegeShot | null } {
  const leader = front(s.enemies);
  if (s.status !== 'fighting' || !leader) return { state: s, shot: null };
  const letters = [...input.word].length;
  const aimed = s.aim[input.username];
  const lane = aimed !== undefined && front(s.enemies, aimed) ? aimed : leader.lane;
  const upgraded = letters >= SIEGE_UPGRADE_LETTERS && s.towers[lane]! < SIEGE_MAX_TOWER;
  const towers = upgraded ? s.towers.map((lv, i) => (i === lane ? lv + 1 : lv)) : s.towers;
  const lesson = !!input.fromLesson;
  const lanes = lesson ? [...new Set(s.enemies.map((e) => e.lane))] : [lane];

  let enemies = s.enemies;
  let kills = 0;
  let dmg = 0;
  for (const l of lanes) {
    const hit = Math.round(letters * (1 + 0.25 * towers[l]!));
    const r = volley(enemies, l, hit);
    enemies = r.enemies;
    kills += r.kills;
    dmg += hit;
  }
  const shot: SiegeShot = { id: s.shotSeq + 1, username: input.username, lane, dmg, kills, lesson, upgraded };
  const state = settle({
    ...s, enemies, towers, killed: s.killed + kills, shotSeq: shot.id, shots: [shot, ...s.shots].slice(0, 6),
    frozenUntil: lesson ? input.now + FREEZE_MS : s.frozenUntil,
  });
  return { state, shot };
}

export function endSiege(s: SiegeState): SiegeState {
  return s.status === 'fighting' ? { ...s, status: 'held' } : s;
}

export function toView(s: SiegeState, now: number = s.lastTickAt): SiegeView {
  const aim = Array(SIEGE_LANES).fill(0) as number[];
  for (const lane of Object.values(s.aim)) aim[lane]! += 1;
  return {
    status: s.status, castle: s.castle, castleMax: s.castleMax, total: s.total, killed: s.killed,
    enemies: s.enemies, towers: s.towers, aim, frozen: s.frozenUntil > now, shots: s.shots,
  };
}
