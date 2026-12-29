/**
 * Push Notification Types
 * Types and interfaces for the daily challenge notification system
 */

/**
 * Permission status for notifications
 */
export type NotificationPermissionStatus = 'granted' | 'denied' | 'prompt' | 'prompt-with-rationale';

/**
 * Result of a permission check or request
 */
export interface PermissionResult {
  status: NotificationPermissionStatus;
  canSchedule: boolean;
}

/**
 * Notification IDs for different notification types
 * Using fixed IDs allows us to update/cancel specific notifications
 */
export const NOTIFICATION_IDS = {
  DAILY_CHALLENGE: 1001,
} as const;

/**
 * A varied notification message template
 */
export interface NotificationMessage {
  /** Translation key for title */
  titleKey: string;
  /** Translation key for body */
  bodyKey: string;
  /** Whether this message includes a letter hint placeholder */
  hasLetterHint: boolean;
}

/**
 * Varied notification messages to keep users engaged
 * Some include {letter} placeholder for a spoiler hint
 */
export const NOTIFICATION_MESSAGES: NotificationMessage[] = [
  // Standard engaging messages
  {
    titleKey: 'pushNotifications.daily.title1',
    bodyKey: 'pushNotifications.daily.body1',
    hasLetterHint: false,
  },
  {
    titleKey: 'pushNotifications.daily.title2',
    bodyKey: 'pushNotifications.daily.body2',
    hasLetterHint: false,
  },
  // Messages with letter spoiler
  {
    titleKey: 'pushNotifications.daily.title3',
    bodyKey: 'pushNotifications.daily.bodyWithHint',
    hasLetterHint: true,
  },
  {
    titleKey: 'pushNotifications.daily.title4',
    bodyKey: 'pushNotifications.daily.body4',
    hasLetterHint: false,
  },
  // More variety
  {
    titleKey: 'pushNotifications.daily.title5',
    bodyKey: 'pushNotifications.daily.bodyWithHint2',
    hasLetterHint: true,
  },
  {
    titleKey: 'pushNotifications.daily.title6',
    bodyKey: 'pushNotifications.daily.body6',
    hasLetterHint: false,
  },
  {
    titleKey: 'pushNotifications.daily.title7',
    bodyKey: 'pushNotifications.daily.body7',
    hasLetterHint: false,
  },
];

/**
 * Category-level notification preferences
 * Controls which types of notifications the user receives
 */
export interface NotificationCategoryPreferences {
  /** Master switch — false suppresses ALL push sends (default: true) */
  pushEnabled: boolean;
  /** Daily challenge reminder (default: true) */
  dailyChallenge: boolean;
  /** Streak at risk warning (default: true) */
  streakWarning: boolean;
  /** Friend challenge invites (default: true) */
  friendInvites: boolean;
  /** Weekly summary digest (default: false) */
  weeklySummary: boolean;
}

/**
 * Default category preferences
 */
export const DEFAULT_CATEGORY_PREFERENCES: NotificationCategoryPreferences = {
  pushEnabled: true,
  dailyChallenge: true,
  streakWarning: true,
  friendInvites: true,
  weeklySummary: false,
};

/**
 * Storage key for category preferences
 */
export const CATEGORY_PREFERENCES_KEY = 'lexiclash_notification_categories';

/**
 * Storage key for push prompt dismissal
 */
export const PROMPT_DISMISSED_UNTIL_KEY = 'lexiclash_push_prompt_dismissed_until';

/**
 * Number of games user must play before seeing push prompt
 */
export const MIN_GAMES_BEFORE_PROMPT = 3;

/**
 * Days to suppress prompt after "Not Now" is clicked
 */
export const PROMPT_DISMISS_DAYS = 7;

/**
 * Window event fired after each games-played increment, so a mounted
 * PushNotificationPrompt can re-check the threshold mid-session instead of
 * only at mount (consent usually resolves before any game is played).
 */
export const GAMES_PLAYED_EVENT = 'lexiclash:games-played';
