/**
 * Push Notification Triggers
 * Maps game events to push notification sends + notification history
 * Fire-and-forget — never blocks the calling handler
 */

import { translatePush, type PushLocale } from '../utils/pushTranslations';
import { mascotImageUrl } from '../services/pushNotificationService';
import { getUserLocale, resolveAchievementName, triggerPush } from './pushTriggersCore';
export {
  getUserLocalesBatch,
  getUserLocale,
  isPushAllowed,
  FRIEND_CHALLENGE_ENTITY,
  CHALLENGE_RESULT_ENTITY,
} from './pushTriggersCore';
export type { PushNotificationType } from './pushTriggersCore';
export {
  notifyFriendRequest,
  notifyFriendAccepted,
  notifyGameInvite,
  notifyDirectMessage,
} from './pushTriggersSocial';
export {
  notifyGiftReceived,
  notifyDailyChallengeReminder,
  notifyLevelUp,
  notifySeasonStart,
  notifyCuratorAssigned,
} from './pushTriggersProgress';
export {
  notifyChallengeAccepted,
  notifyChallengeDeclined,
  notifyChallengeResult,
  notifyAsyncChallengeReceived,
  notifyAsyncChallengeResult,
} from './pushTriggersChallenges';
export {
  notifyWordTowerWreck,
  notifyWordTowerPass,
  notifyDailyPass,
  notifyRivalPing,
  notifyRecordBroken,
  notifyAdminAlert,
} from './pushTriggersCompetitive';

/**
 * Notify user of a single achievement unlock.
 * Accepts an achievement KEY (e.g. 'WORD_MASTER') — resolves the localized
 * display name from the user's profile.language. Pre-localized name strings
 * are still accepted (no translation table match → used verbatim) for
 * backwards compat with legacy call sites and tests.
 */
export async function notifyAchievement(
  toUserId: string,
  achievementKeyOrName: string,
  precomputedLocale?: PushLocale
): Promise<void> {
  const locale = precomputedLocale ?? (await getUserLocale(toUserId));
  const name = resolveAchievementName(achievementKeyOrName, locale);
  return triggerPush(toUserId, 'achievement', {
    title: translatePush(locale, 'achievement.title'),
    body: translatePush(locale, 'achievement.body', { name }),
    imageUrl: mascotImageUrl('mindblown'),
    data: {
      type: 'achievement',
      deepLink: '/adventure/achievements',
    },
  }, 'both');
}

/**
 * Notify user of multiple achievement unlocks in a single push.
 * Coalesces N unlocks into one notification — prevents the "3 pushes for one
 * game-end" UX bug where every achievement fires its own banner.
 *
 * 1 key  → "You earned: {name}"
 * 2 keys → "You earned: {a} & {b}"
 * 3+ keys → "You earned: {a}, {b} +{rest} more"
 *
 * No-op for empty arrays.
 */
export async function notifyAchievementsBatch(
  toUserId: string,
  achievementKeys: string[],
  precomputedLocale?: PushLocale
): Promise<void> {
  if (achievementKeys.length === 0) return;
  if (achievementKeys.length === 1) {
    return notifyAchievement(toUserId, achievementKeys[0], precomputedLocale);
  }
  const locale = precomputedLocale ?? (await getUserLocale(toUserId));
  const names = achievementKeys.map((k) => resolveAchievementName(k, locale));
  const count = names.length;
  const title = translatePush(locale, 'achievement.titleMulti', { count });
  const body = count === 2
    ? translatePush(locale, 'achievement.bodyTwo', { a: names[0], b: names[1] })
    : translatePush(locale, 'achievement.bodyMore', {
        a: names[0],
        b: names[1],
        rest: count - 2,
      });
  return triggerPush(toUserId, 'achievement', {
    title,
    body,
    imageUrl: mascotImageUrl('mindblown'),
    data: {
      type: 'achievement',
      deepLink: '/adventure/achievements',
    },
  }, 'both');
}
