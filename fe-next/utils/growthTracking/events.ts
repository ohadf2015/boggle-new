import type { CoreGrowthEvent } from './eventsCore';
import type { EducationGrowthEvent } from './eventsEducation';
import type { PlayGrowthEvent } from './eventsPlay';

// Growth event types for tracking viral loops and engagement
export type GrowthEvent = CoreGrowthEvent | EducationGrowthEvent | PlayGrowthEvent;

/** Onboarding funnel step identifiers (FTUE state machine). */
export type OnboardingStep =
  | 'language'
  | 'calmMode'
  | 'tutorial'
  | 'profile'
  | 'style'
  | 'quickStart'
  | 'mode_select';

export interface GrowthEventData {
  // Common properties
  timestamp?: number;
  sessionId?: string;
  userId?: string;
  isGuest?: boolean;

  // Game context
  gameCode?: string;
  roomName?: string;
  language?: string;
  playerCount?: number;

  // Event-specific data
  score?: number;
  wordCount?: number;
  achievementId?: string;
  achievementTier?: string;
  shareMethod?: 'whatsapp' | 'copy' | 'qr' | 'native' | 'facebook' | 'telegram' | 'twitter' | 'discord' | 'email' | 'sms' | 'linkedin';
  referralSource?: string;
  streakDays?: number;
  position?: number; // Leaderboard position

  // Custom properties
  [key: string]: unknown;
}
