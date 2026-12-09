import { translatePush, type PushLocale } from '../utils/pushTranslations';
import { mascotImageUrl } from '../services/pushNotificationService';
import { sendToUser } from './fcmService';
import logger from '../utils/logger';
import { LANGUAGE_AUTONYMS, getUserLocale, isPushAllowed, triggerPush } from './pushTriggersCore';

/**
 * Notify user they received a gift (N-1 gap / E-7)
 */
export async function notifyGiftReceived(
  toUserId: string,
  senderUsername: string,
  giftType: string,
  senderId?: string
): Promise<void> {
  const locale = await getUserLocale(toUserId);
  const labelKey = `giftLabel.${giftType}`;
  // Fall through to raw giftType if no label key exists in dict
  const label = translatePush(locale, labelKey);
  const resolvedLabel = label === labelKey ? giftType : label;

  return triggerPush(toUserId, 'gift_received', {
    title: translatePush(locale, 'giftReceived.title'),
    body: translatePush(locale, 'giftReceived.body', { sender: senderUsername, label: resolvedLabel }),
    imageUrl: mascotImageUrl('celebration'),
    data: {
      type: 'gift_received',
      deepLink: '/friends',
    },
  }, 'both', senderId);
}

/**
 * Remind user to complete today's daily challenge (server-side cron)
 * Only called for users who haven't played today (gate enforced by cron query)
 */
export async function notifyDailyChallengeReminder(
  toUserId: string,
  override?: {
    title?: string;
    body?: string;
    deepLink?: string;
    variant?: number;
    locale?: PushLocale;
    imageUrl?: string;
    kind?: string;
  }
): Promise<boolean> {
  // Hourly reminder cron pre-fetches every recipient's locale in one batch
  // via getDailyChallengePushRecipients(). When the caller passes it through
  // we skip the per-user profiles round-trip — that fan-out was a primary
  // contributor to Supabase queue saturation (Sentry 136).
  const locale = override?.locale ?? (await getUserLocale(toUserId));
  const title = override?.title ?? translatePush(locale, 'dailyChallenge.title');
  const body = override?.body ?? translatePush(locale, 'dailyChallenge.body');
  const deepLink = override?.deepLink ?? '/daily';
  const imageUrl = override?.imageUrl ?? mascotImageUrl('encouraging');

  // This is a 'push_only' nudge — no in-app history row — so we inline the
  // pref-check + send instead of going through triggerPush(). That lets us
  // RETURN whether a device actually received it. The cron must only mark a
  // user as "reminded today" on a true return; otherwise one non-delivering
  // tick (dead token, FCM hiccup) silences them for the rest of the day with
  // no retry. Mirrors triggerPush's never-throw contract.
  try {
    const allowed = await isPushAllowed(toUserId, 'daily_challenge');
    if (!allowed) return false;
    const delivered = await sendToUser(toUserId, {
      title,
      body,
      imageUrl,
      data: {
        type: 'daily_challenge',
        deepLink,
        ...(override?.variant !== undefined ? { variant: String(override.variant) } : {}),
        ...(override?.kind ? { kind: override.kind } : {}),
      },
    });
    return delivered > 0;
  } catch (error) {
    logger.error('PUSH_TRIGGER', `daily reminder send failed for ${toUserId}: ${(error as Error).message}`);
    return false;
  }
}

/**
 * Notify user of a level up (N-11)
 */
export async function notifyLevelUp(
  toUserId: string,
  newLevel: number,
  precomputedLocale?: PushLocale
): Promise<void> {
  const locale = precomputedLocale ?? (await getUserLocale(toUserId));
  return triggerPush(toUserId, 'level_up', {
    title: translatePush(locale, 'levelUp.title', { level: newLevel }),
    body: translatePush(locale, 'levelUp.body', { level: newLevel }),
    imageUrl: mascotImageUrl('celebration'),
    data: {
      type: 'level_up',
      deepLink: '/adventure',
    },
  }, 'both');
}

/**
 * Notify user that a new season has started.
 * `prevSeasonId` is the season that just ended — when the player has a row
 * in that archive, they have rewards to claim and the body switches to the
 * "claim now" copy. When prevSeasonId is omitted, body falls to a generic
 * "new season has begun" line (e.g. season-1 cold-start, no archive yet).
 */
export async function notifySeasonStart(
  toUserId: string,
  newSeasonId: number,
  prevSeasonId?: number,
  precomputedLocale?: PushLocale
): Promise<void> {
  const locale = precomputedLocale ?? (await getUserLocale(toUserId));
  const bodyKey = prevSeasonId ? 'seasonStart.body' : 'seasonStart.bodyNoClaim';
  return triggerPush(toUserId, 'season_start', {
    title: translatePush(locale, 'seasonStart.title', { n: newSeasonId }),
    body: translatePush(locale, bodyKey, prevSeasonId ? { prev: prevSeasonId } : {}),
    imageUrl: mascotImageUrl('celebration'),
    data: {
      type: 'season_start',
      deepLink: '/leaderboard?seasonModal=1',
    },
  }, 'both');
}

/**
 * Notify a user that an admin just granted them the Language Curator role for a
 * language. Localized to the recipient's UI language; the curated language is
 * named by its autonym so it's recognizable in any locale. Deep-links to the
 * curator dashboard. Fire-and-forget — a push failure never blocks the assign.
 *
 * trustTier is accepted for call-site symmetry / future copy, but deliberately
 * NOT surfaced in the body: tier is admin-facing jargon, and the welcome should
 * feel like a celebration, not a permissions report.
 */
export async function notifyCuratorAssigned(
  toUserId: string,
  language: string,
  _trustTier?: number
): Promise<void> {
  const locale = await getUserLocale(toUserId);
  const languageName = LANGUAGE_AUTONYMS[language] ?? language;
  return triggerPush(toUserId, 'curator_assigned', {
    title: translatePush(locale, 'curatorAssigned.title'),
    body: translatePush(locale, 'curatorAssigned.body', { language: languageName }),
    imageUrl: mascotImageUrl('celebration'),
    data: {
      type: 'curator_assigned',
      deepLink: '/curator',
    },
  }, 'both');
}
