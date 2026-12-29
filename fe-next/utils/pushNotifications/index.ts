/**
 * Push Notifications Module
 * Manages daily challenge reminders on native mobile platforms
 */

// Types
export * from './types';

// Category preferences
export {
  loadCategoryPreferences,
  saveCategoryPreferences,
  shouldShowPushPrompt,
  shouldShowFirstWinPushPrompt,
  clearFirstWinPromptPending,
  dismissPushPrompt,
  incrementGamesPlayed,
} from './categoryPreferences';

// Permission handling
export {
  checkNotificationPermission,
  canScheduleNotifications,
} from './permissions';

// Scheduling
export {
  cancelDailyNotification,
} from './scheduler';

// Token registration (FCM)
export {
  registerPushToken,
  unregisterPushToken,
  setupPushListeners,
} from './tokenRegistration';
