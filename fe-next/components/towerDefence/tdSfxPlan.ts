import type { TdEvent, TowerKind } from '@/shared/td/types';

const files = (...names: string[]) => names.map((n) => `/sounds/td/${n}.mp3`);

interface Cue {
  files: string[];
  volume: number;
  /** minimum ms between two starts */
  gap: number;
  /** simultaneous voices of this cue */
  max: number;
  /** length of the longest variant, ms */
  ms: number;
  jitter: number;
  /** rare cues play even when the voice pool is full */
  priority?: boolean;
}

const cue = (names: string[], volume: number, ms: number, gap = 80, max = 2, jitter = 0.07): Cue => ({ files: files(...names), volume, ms, gap, max, jitter });
const stinger = (names: string[], volume: number, ms: number): Cue => ({ ...cue(names, volume, ms, 250, 1, 0), priority: true });

export const CUES = {
  fireArrow: cue(['arrow-1', 'arrow-2', 'arrow-3'], 0.3, 320, 90),
  fireCannon: cue(['cannon-1', 'cannon-2'], 0.4, 530, 140),
  fireFrost: cue(['frost-1', 'frost-2'], 0.25, 440, 130),
  fireMage: cue(['mage-1', 'mage-2'], 0.28, 480, 130),
  hitArrow: cue(['hit-arrow-1', 'hit-arrow-2'], 0.25, 400, 110),
  blast: cue(['blast-1', 'blast-2'], 0.55, 700, 150),
  hitFrost: cue(['hit-frost'], 0.2, 420, 160),
  hitMage: cue(['hit-mage'], 0.35, 410, 130),
  death: cue(['death-1', 'death-2'], 0.45, 410, 90, 3, 0.1),
  coin: cue(['coin-1', 'coin-2'], 0.35, 350, 70, 3, 0.05),
  clash: cue(['clash-1', 'clash-2'], 0.35, 220, 260),
  tap: cue(['tap'], 0.35, 120, 60, 1, 0.03),
  build: cue(['build'], 0.6, 600, 100, 1, 0.03),
  upgrade: stinger(['upgrade'], 0.65, 830),
  combo: stinger(['combo'], 0.75, 970),
  bossIn: stinger(['boss-in'], 0.9, 2000),
  bossAbility: stinger(['boss-ability'], 0.8, 980),
  slowIn: stinger(['slow-in'], 0.6, 770),
  slowOut: stinger(['slow-out'], 0.55, 420),
  success: stinger(['success'], 0.7, 530),
  fail: stinger(['fail'], 0.6, 480),
  wave: stinger(['wave'], 0.65, 1270),
  win: stinger(['win'], 0.9, 1710),
  lose: stinger(['lose'], 0.85, 1980),
  leak: stinger(['leak'], 0.75, 650),
  meteorFall: stinger(['meteor-fall'], 0.6, 1020),
  meteor: stinger(['meteor'], 0.9, 1390),
  knights: stinger(['knights'], 0.7, 540),
  knightsFall: stinger(['clash-2'], 0.6, 220),
  freeze: stinger(['freeze'], 0.7, 1010),
} satisfies Record<string, Cue>;

export type TdCue = keyof typeof CUES;

export const BED_SRC = ['/sounds/td/bed.webm', '/sounds/td/bed.mp3'];

const LEGACY = {
  coinCollect: 'coin',
  buttonClick: 'tap',
  tileAppear: 'build',
  upgradePurchase: 'upgrade',
  coinCascade: 'coin',
  drillStart: 'tap',
  wordAccepted: 'success',
  wordRejected: 'fail',
} as const satisfies Record<string, TdCue>;

export type TdSoundName = TdCue | keyof typeof LEGACY;

export const resolveCue = (name: TdSoundName): TdCue => (name in LEGACY ? LEGACY[name as keyof typeof LEGACY] : (name as TdCue));

const FIRE: Partial<Record<TowerKind, TdCue>> = { arrow: 'fireArrow', cannon: 'fireCannon', frost: 'fireFrost', mage: 'fireMage' };
const HIT: Partial<Record<TowerKind, TdCue>> = { arrow: 'hitArrow', cannon: 'blast', frost: 'hitFrost', mage: 'hitMage' };

export function cuesForEvent(e: TdEvent): TdCue[] {
  switch (e.type) {
    case 'fire': return FIRE[e.tower] ? [FIRE[e.tower]!] : [];
    case 'hit': return HIT[e.tower] ? [HIT[e.tower]!] : [];
    // splash emits one damage per enemy, so only the warriors' melee is audible
    case 'damage': return e.blocked ? ['clash'] : [];
    case 'kill': return ['king', 'golem', 'witch', 'tunneler'].includes(e.kind) ? ['death', 'blast'] : ['death'];
    case 'leak': return ['leak'];
    case 'waveStart': return ['wave'];
    case 'boss': return ['bossIn'];
    case 'meterFull': return ['combo'];
    case 'meteorFalling': return ['meteorFall'];
    case 'meteor': return ['meteor'];
    case 'knights': return ['knights'];
    case 'knightsFall': return ['knightsFall'];
    case 'freeze': return ['freeze'];
    case 'goldDrop': return ['coin'];
    case 'won': return ['win'];
    case 'lost': return ['lose'];
    case 'bossAbility': return ['bossAbility'];
    case 'squadUp': return ['knights'];
    case 'squadFall': return ['knightsFall'];
    case 'wardBreak': return ['hitFrost'];
    case 'wardResist': return ['clash'];
    case 'chain': return ['hitMage'];
    case 'runeStrike': return ['blast'];
    case 'breach': return ['leak'];
    case 'offer': return ['upgrade'];
    case 'hone': return ['upgrade'];
    default: return [];
  }
}

export function pickVariant(list: readonly string[], last: string | undefined, rng: () => number = Math.random): string {
  const pool = list.length > 1 ? list.filter((f) => f !== last) : list;
  return pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))]!;
}

export const jitterRate = (spread: number, rng: () => number = Math.random) => 1 + (rng() * 2 - 1) * spread;

export const MAX_VOICES = 8;

export function createVoiceLimiter() {
  const started: Partial<Record<TdCue, number>> = {};
  let voices: { cue: TdCue; until: number }[] = [];
  return {
    admit(name: TdCue, now: number): boolean {
      const c: Cue = CUES[name];
      voices = voices.filter((v) => v.until > now);
      if (now - (started[name] ?? -Infinity) < c.gap) return false;
      if (voices.filter((v) => v.cue === name).length >= c.max) return false;
      if (!c.priority && voices.length >= MAX_VOICES) return false;
      started[name] = now;
      voices.push({ cue: name, until: now + c.ms });
      return true;
    },
  };
}
