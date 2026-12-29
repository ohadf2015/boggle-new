/**
 * Boss Battle Type Definitions
 *
 * TypeScript interfaces and types for the Adventure Mode boss battle system.
 * Each world (1-10) has a unique boss at level 7 with a distinct "twist mechanic"
 * that changes core gameplay.
 */

import type { BossTwistType } from './bossTwist';

export type { BossTwistType };

// ==============================================
// BOSS TWIST MECHANICS
// ==============================================

/**
 * All valid boss twist types for validation
 */
export const BOSS_TWIST_TYPES: BossTwistType[] = [
  'popQuiz',
  'hiveMind',
  'etymologyDig',
  'idiomBattle',
  'assemblyLine',
  'scrambledReality',
  'mirrorMatch',
  'stellarForge',
  'babelSummit',
  'finalWord',
];

// ==============================================
// BOSS TAUNTS
// ==============================================

/**
 * Boss dialogue lines keyed by gameplay event
 * All values are translation keys resolved at render time
 */
export interface BossTaunts {
  /** Lines shown at the start of the boss battle */
  onStart: string[];
  /** Lines for when the player finds a strong word */
  onGoodWord: string[];
  /** Lines for when the player submits a weak/invalid word */
  onBadWord: string[];
  /** Lines triggered by the boss's unique mechanic */
  onMechanic: string[];
  /** Lines when the timer is running low */
  onLowTime: string[];
  /** Victory line (player wins) */
  onVictory: string;
  /** Defeat line (player loses) */
  onDefeat: string;
}

/**
 * Events that can trigger a boss taunt
 */
export type BossTauntEvent = keyof BossTaunts;

// ==============================================
// BOSS MECHANIC CONFIGURATION
// ==============================================

/**
 * Configuration for a boss's unique twist mechanic
 */
export interface BossTwistMechanic {
  /** Which twist type this mechanic uses */
  type: BossTwistType;
  /** Translation key for mechanic description (shown in boss intro) */
  description: string;
  /** Mechanic-specific parameters (varies per twist type) */
  params: Record<string, unknown>;
}

// ==============================================
// BOSS PHASE CONFIGURATION
// ==============================================

export interface BossPhaseModifiers {
  speedMultiplier?: number;
  bonusMultiplier?: number;
  extraTileCount?: number;
  mechanicOverride?: Record<string, unknown>;
  gridEffect?: string;
  bossDamageMultiplier?: number;
}

export interface BossPhaseConfig {
  nameKey: string;
  hpThreshold: number;
  mechanicModifiers: BossPhaseModifiers;
  transitionTextKey?: string;
  entryAbility?: string;
  transitionTaunt?: BossTauntEvent;
}

// ==============================================
// BOSS CONFIGURATION
// ==============================================

/**
 * Complete configuration for a single boss character
 */
/**
 * State-based image paths for boss visual reactions
 */
export interface BossImageSet {
  /** Default idle/standing pose */
  idle: string;
  /** Aggressive attacking pose */
  attack: string;
  /** Recoiling hurt pose */
  hurt: string;
  /** Enraged low-HP pose */
  enraged: string;
  /** Defeated/slumped pose */
  defeated: string;
}

/** Visual state the boss avatar can be in */
export type BossVisualState = keyof BossImageSet;

export interface BossConfig {
  /** Unique boss identifier matching WORLD_CONFIGS bossName */
  id: string;
  /** World number this boss belongs to (1-10) */
  worldId: number;
  /** Translation key for the boss's display name */
  displayName: string;
  /** Short personality description (internal, not displayed) */
  personality: string;
  /** Visual theme identifier for styling */
  visualTheme: string;
  /** Path to the boss character image (idle state, backwards compat) */
  imagePath: string;
  /** State-based image set for visual reactions */
  images: BossImageSet;
  /** Translation key for the boss storyline intro text */
  storylineIntro: string;
  /** The boss's unique twist mechanic */
  twistMechanic: BossTwistMechanic;
  /** Boss dialogue lines */
  taunts: BossTaunts;
  /** Phase configurations (ordered by descending HP threshold) */
  phases: BossPhaseConfig[];
}
