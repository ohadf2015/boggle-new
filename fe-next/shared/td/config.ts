import type { Difficulty, Boon, BossKind, EnemyKind, EnemySpec, ReinforcementKind, TowerKind, TowerSpec } from './types';

export const START_GOLD = 280;
/** Easy is a gentle first run; normal is the tuned game; the score multiplier keeps easy below hard. */
export const DIFFICULTY: Record<Difficulty, { hp: number; gold: number; lives: number; score: number }> = {
  easy: { hp: 0.65, gold: 120, lives: 10, score: 0.6 },
  normal: { hp: 1, gold: 0, lives: 0, score: 1 },
  hard: { hp: 1.2, gold: -30, lives: -5, score: 1.3 },
};
export const START_LIVES = 20;
export const SELL_REFUND = 0.7;
export const FIRST_WAVE_DELAY = 25;
export const BETWEEN_WAVES = 14;
export const EARLY_BONUS_PER_SECOND = 2;
export const waveIncome = (wave: number) => 30 + 6 * wave;
export const METER_MAX = 18;
export const METER_GROWTH = 10;
export const WRONG_LOCK_SECONDS = 6;
export const WRONG_METER_KEEP = 0.5;
export const CANNON_FLIGHT = 0.7;
export const WAVE_COUNT = 15;
export const BOSS_WAVES = [5, 10, 15];

/** Warded enemies shrug off most damage until a tower inscribed with the matching word strips the ward. */
export const WARD_RESIST = 0.7;
export const RUNE_BONUS = 1.5;
export const RUNE_COST = 15;
export const WARD_BREAK_CHARGE = 2;

export const TOWERS: Record<TowerKind, TowerSpec> = {
  arrow: {
    pierce: false,
    homing: true,
    speed: 620,
    tiers: [
      { cost: 70, damage: 11, rate: 2, range: 135 },
      { cost: 80, damage: 16, rate: 2.4, range: 150 },
    ],
    branches: [
      { cost: 140, damage: 46, rate: 1.5, range: 215, critEvery: 4 },
      { cost: 140, damage: 17, rate: 3, range: 150, multishot: 3 },
    ],
  },
  cannon: {
    pierce: false,
    homing: false,
    speed: 0,
    tiers: [
      { cost: 100, damage: 28, rate: 0.55, range: 125, splash: 46 },
      { cost: 110, damage: 44, rate: 0.6, range: 135, splash: 52 },
    ],
    branches: [
      { cost: 170, damage: 95, rate: 0.4, range: 230, splash: 72 },
      { cost: 170, damage: 52, rate: 0.85, range: 140, splash: 56, burn: 14 },
    ],
  },
  frost: {
    pierce: true,
    homing: true,
    speed: 380,
    tiers: [
      { cost: 80, damage: 3, rate: 1, range: 110, splash: 34, slow: 0.35, slowSeconds: 2 },
      { cost: 90, damage: 5, rate: 1.2, range: 120, splash: 38, slow: 0.45, slowSeconds: 2.2 },
    ],
    branches: [
      { cost: 140, damage: 10, rate: 1.4, range: 135, splash: 44, slow: 0.5, slowSeconds: 2.5, stunEvery: 3, stunSeconds: 1.2 },
      { cost: 140, damage: 7, rate: 1.2, range: 120, slow: 0.55, slowSeconds: 1.2, aura: true },
    ],
  },
  mage: {
    pierce: true,
    homing: true,
    speed: 420,
    tiers: [
      { cost: 120, damage: 36, rate: 0.55, range: 120 },
      { cost: 130, damage: 60, rate: 0.6, range: 130 },
    ],
    branches: [
      { cost: 190, damage: 70, rate: 0.66, range: 140, chain: 3 },
      { cost: 190, damage: 90, rate: 0.66, range: 140, shred: true },
    ],
  },
  barracks: {
    pierce: false,
    homing: false,
    speed: 0,
    tiers: [
      { cost: 90, damage: 9, rate: 1, range: 110, soldiers: 2, soldierHp: 90, slow: 0.35 },
      { cost: 100, damage: 14, rate: 1, range: 115, soldiers: 3, soldierHp: 120, slow: 0.4 },
    ],
    branches: [
      { cost: 150, damage: 16, rate: 1, range: 120, soldiers: 3, soldierHp: 300, slow: 0.5 },
      { cost: 150, damage: 40, rate: 1, range: 120, soldiers: 3, soldierHp: 160, slow: 0.4 },
    ],
  },
};

export const BUILDABLE: TowerKind[] = ['arrow', 'cannon', 'frost', 'mage', 'barracks'];
export const SQUAD_RESPAWN = 9;
export const SQUAD_REACH = 30;
export const SQUAD_SLOW_REACH = 60;

export const ENEMIES: Record<EnemyKind, EnemySpec> = {
  grunt: { hp: 60, speed: 38, armour: 0, gold: 7, lives: 1, charge: 1, bite: 10 },
  runner: { hp: 42, speed: 86, armour: 0, gold: 8, lives: 1, charge: 1, bite: 8 },
  swarm: { hp: 16, speed: 46, armour: 0, gold: 2, lives: 1, charge: 0.35, bite: 4 },
  brute: { hp: 260, speed: 26, armour: 10, gold: 20, lives: 2, charge: 3, bite: 30 },
  king: { hp: 3000, speed: 17, armour: 12, gold: 220, lives: 99, charge: 0, bite: 120 },
  golem: { hp: 800, speed: 19, armour: 16, gold: 160, lives: 99, charge: 0, bite: 150 },
  witch: { hp: 700, speed: 24, armour: 4, gold: 160, lives: 99, charge: 0, bite: 80 },
  tunneler: { hp: 750, speed: 22, armour: 10, gold: 160, lives: 99, charge: 0, bite: 100 },
};

export const BOSSES: BossKind[] = ['king', 'golem', 'witch', 'tunneler'];
export const isBoss = (kind: EnemyKind): kind is BossKind => (BOSSES as EnemyKind[]).includes(kind);
/** seconds between boss abilities, and how far each reaches */
export const BOSS_ABILITY = {
  king: { every: 7, reach: 0, summon: 5 },
  golem: { every: 9, reach: 160, stun: 4 },
  witch: { every: 9, reach: 170, stun: 3, heal: 0.08 },
  tunneler: { every: 0, reach: 0 },
} as const;

/** Health grows every wave so early towers need upgrades. */
export const waveHpScale = (wave: number) => 1 + 0.14 * (wave - 1) + 0.006 * (wave - 1) ** 2;
export const bossHpScale = (wave: number) => Math.max(0.6, -0.2 + 0.2 * wave);
export const ELITE_HP = 1.8;
export const ELITE_ARMOUR = 10;
export const ELITE_SPEED = 1.4;
export const ELITE_REGEN = 0.04;

export const BOONS: Boon[] = ['tithe', 'sharpshot', 'masonry', 'scholar', 'quartermaster', 'bulwark'];
export const OFFER_AFTER = [3, 6, 9, 12];
export const TITHE_GOLD = 160;

export const REINFORCEMENTS: ReinforcementKind[] = ['meteor', 'knights', 'freeze', 'gold'];
export const METEOR = { damage: 320, radius: 80, delay: 1.4 };
export const KNIGHTS = { hp: 700, dps: 45, seconds: 15, ahead: 70 };
export const FREEZE_SECONDS = 4;
export const GOLD_DROP = 150;

/** Repeatable spend on a tier-3 tower: each rank costs more and adds damage (and soldier toughness). */
export const HONE = { base: 200, growth: 1.5, damage: 0.08, soldierHp: 0.1, maxRank: 8 };
/** Gold a player may keep in hand at a wave start without it counting as idle. */
export const IDLE_ALLOWANCE = 250;
