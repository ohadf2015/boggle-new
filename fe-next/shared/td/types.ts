export type TowerKind = 'arrow' | 'cannon' | 'frost' | 'mage' | 'barracks';
export type BossKind = 'king' | 'golem' | 'witch' | 'tunneler';
export type EnemyKind = 'grunt' | 'brute' | 'runner' | 'swarm' | BossKind;
export type ReinforcementKind = 'meteor' | 'knights' | 'freeze' | 'gold';
export type Difficulty = 'easy' | 'normal' | 'hard';
export type Phase = 'prep' | 'wave' | 'won' | 'lost';
export type Elite = 'armoured' | 'swift' | 'regen';
export type MapEvent = 'fog' | 'bounty' | 'rush';
export type Boon = 'tithe' | 'sharpshot' | 'masonry' | 'scholar' | 'quartermaster' | 'bulwark';
export type ComboId = 'iceArrows' | 'runedArrows' | 'spotter' | 'shatter' | 'firestorm' | 'storm' | 'drill' | 'rally';
/** 0 or 1: the two tier-3 specialisations of a tower */
export type Branch = 0 | 1;

export interface Point {
  x: number;
  y: number;
}

export interface Pad extends Point {
  id: number;
}

export interface TowerTier {
  cost: number;
  damage: number;
  /** shots per second */
  rate: number;
  range: number;
  splash?: number;
  slow?: number;
  slowSeconds?: number;
  /** arrows: extra targets per volley */
  multishot?: number;
  /** every Nth shot deals triple damage */
  critEvery?: number;
  /** mage: jumps to this many extra enemies */
  chain?: number;
  /** cannon: burn damage per second for 3 s */
  burn?: number;
  /** frost: every Nth hit freezes the target solid for this long */
  stunEvery?: number;
  stunSeconds?: number;
  /** frost: no projectile, slows and hurts everything in range each pulse */
  aura?: boolean;
  /** mage: strips armour and adds 25% damage taken for a few seconds */
  shred?: boolean;
  /** barracks: soldiers in the squad and the hp of each */
  soldiers?: number;
  soldierHp?: number;
}

export interface TowerSpec {
  pierce: boolean;
  /** Homing projectiles follow the target; a lobbed shell lands where the target was. */
  homing: boolean;
  speed: number;
  tiers: [TowerTier, TowerTier];
  branches: [TowerTier, TowerTier];
}

export interface EnemySpec {
  hp: number;
  speed: number;
  armour: number;
  gold: number;
  lives: number;
  charge: number;
  /** damage per second dealt to soldiers blocking it */
  bite: number;
}

export interface WaveGroup {
  kind: EnemyKind;
  count: number;
  every: number;
  delay?: number;
}

export interface WavePlan {
  groups: WaveGroup[];
  /** lesson word index the wave's warded enemies carry, null when there is no lesson */
  ward: number | null;
  /** share of non-boss enemies that carry the ward */
  wardShare: number;
  eliteShare: number;
  event: MapEvent | null;
  bosses: BossKind[];
}

export interface Tower {
  pad: number;
  kind: TowerKind;
  tier: 1 | 2 | 3;
  branch: Branch | null;
  spent: number;
  cooldown: number;
  /** angle the tower last aimed at, for the renderer */
  aim: number;
  /** lesson word index inscribed on the tower */
  rune: number | null;
  /** seconds the tower is knocked out by a boss */
  stunned: number;
  shots: number;
  /** hone ranks bought on a tier-3 tower */
  rank: number;
}

export interface Enemy extends Point {
  id: number;
  kind: EnemyKind;
  hp: number;
  maxHp: number;
  dist: number;
  /** 0 the long road, 1 the tunnel shortcut */
  route: 0 | 1;
  slow: number;
  slowFor: number;
  blocked: boolean;
  /** sideways offset from the road centre */
  lane: number;
  /** personal pace multiplier around 1 */
  pace: number;
  elite: Elite | null;
  ward: number | null;
  burn: number;
  burnFor: number;
  shredFor: number;
  stunFor: number;
  /** bosses: seconds until the next ability */
  abilityIn: number;
}

export interface Projectile extends Point {
  id: number;
  tower: TowerKind;
  tier: number;
  branch: Branch | null;
  pad: number;
  from: Point;
  to: Point;
  target: number;
  damage: number;
  flight: number;
  age: number;
  rune: number | null;
  crit: boolean;
}

/** Soldiers standing on the road: barracks squads and the knights reinforcement. */
export interface Squad extends Point {
  pad: number | null;
  hp: number;
  maxHp: number;
  count: number;
  dps: number;
  hold: number;
  /** seconds until a fallen barracks squad is back, 0 while standing */
  respawn: number;
}

export interface Knights extends Point {
  dist: number;
  hp: number;
  maxHp: number;
  timeLeft: number;
}

export interface Spawn {
  kind: EnemyKind;
  at: number;
}

/** Running tallies the end-of-run score is built from. */
export interface RunStats {
  spent: number;
  refunded: number;
  kills: number;
  bossKills: number;
  /** max hp of everything killed: the threat the defence removed */
  hpKilled: number;
  wardBreaks: number;
  strikesRight: number;
  strikesWrong: number;
  /** gold above the allowance sitting unspent at each wave start */
  idleGold: number;
  earlyGold: number;
  combos: ComboId[];
  /** the boss that reached the castle, if one did */
  breach: BossKind | null;
}

export interface TdState {
  seed: number;
  rng: number;
  difficulty: Difficulty;
  /** number of lesson words; 0 plays without wards */
  lexicon: number;
  plan: WavePlan[];
  time: number;
  phase: Phase;
  gold: number;
  lives: number;
  /** waves started so far (1-based number of the running wave) */
  wave: number;
  nextWaveIn: number;
  spawnQueue: Spawn[];
  waveClock: number;
  enemies: Enemy[];
  towers: Partial<Record<number, Tower>>;
  projectiles: Projectile[];
  squads: Squad[];
  /** the tunneler boss has opened the shortcut lane */
  shortcut: boolean;
  boons: Boon[];
  offer: Boon[] | null;
  meter: number;
  meterMax: number;
  meterLockedFor: number;
  reinforcementReady: boolean;
  frozenFor: number;
  knights: Knights | null;
  meteor: (Point & { in: number }) | null;
  nextId: number;
  stats: RunStats;
}

export type BossAbility = 'summon' | 'stomp' | 'frostNova' | 'tunnel';

export type TdEvent =
  | { type: 'fire'; tower: TowerKind; tier: number; pad: number; projectile: number; branch?: Branch | null }
  | { type: 'hit'; tower: TowerKind; x: number; y: number; splash: number; branch?: Branch | null; crit?: boolean }
  | { type: 'damage'; enemy: number; amount: number; x: number; y: number; blocked: boolean }
  | { type: 'kill'; enemy: number; kind: EnemyKind; gold: number; x: number; y: number }
  | { type: 'leak'; kind: EnemyKind; lives: number }
  | { type: 'waveStart'; wave: number; bonus: number }
  | { type: 'boss'; enemy: number; kind?: BossKind }
  | { type: 'meterFull' }
  | { type: 'meteorFalling'; x: number; y: number; seconds: number }
  | { type: 'meteor'; x: number; y: number }
  | { type: 'knights'; x: number; y: number }
  | { type: 'knightsFall'; x: number; y: number }
  | { type: 'freeze' }
  | { type: 'goldDrop'; amount: number }
  | { type: 'won' }
  | { type: 'lost' }
  | { type: 'chain'; points: Point[] }
  | { type: 'wardBreak'; enemy: number; word: number; x: number; y: number }
  | { type: 'wardResist'; enemy: number; x: number; y: number }
  | { type: 'squadUp'; pad: number; x: number; y: number }
  | { type: 'squadFall'; pad: number; x: number; y: number }
  | { type: 'bossAbility'; ability: BossAbility; x: number; y: number; pads: number[] }
  | { type: 'breach'; kind: EnemyKind }
  | { type: 'offer'; boons: Boon[] }
  | { type: 'runeStrike'; word: number; x: number; y: number }
  | { type: 'hone'; pad: number; rank: number }
  | { type: 'strikeMiss' };
