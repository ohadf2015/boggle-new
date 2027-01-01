import { type PushLocale, isPushLocale, countryToLocale } from '../utils/pushTranslations';
import { getCachedTranslation } from '../../translations/loadTranslation';
import type { Language } from '@/types';
import { isSupabaseConfigured, getSupabase } from './supabase';
import logger from '../utils/logger';
import { type FCMPayload, sendToUser } from './fcmService';
import { getUserProfile } from '../utils/socialHelpers';
import { mayNotify } from '@/lib/rivals/contact';
import { emitLiveNotice, userHasLiveSocket } from '../utils/liveNotice';

/**
 * Resolve a single achievement key (e.g. 'WORD_MASTER') to a display name in
 * the recipient's locale. Falls back to English, then to a humanized key.
 */
export function resolveAchievementName(key: string, locale: PushLocale): string {
  const t = getCachedTranslation(locale as Language) as { achievements?: Record<string, { name?: string }> } | undefined;
  const localized = t?.achievements?.[key]?.name;
  if (localized) return localized;
  const en = getCachedTranslation('en') as { achievements?: Record<string, { name?: string }> } | undefined;
  const enName = en?.achievements?.[key]?.name;
  if (enName) return enName;
  return key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export type PushNotificationType =
  | 'friend_request'
  | 'friend_accepted'
  | 'game_invite'
  | 'turn_reminder'
  | 'achievement'
  | 'daily_challenge'
  | 'direct_message'
  | 'challenge_accepted'
  | 'challenge_declined'
  | 'challenge_result'
  | 'async_challenge_received'
  | 'async_challenge_result'
  | 'gift_received'
  | 'level_up'
  | 'season_start'
  | 'curator_assigned'
  | 'word_tower_wreck'
  | 'word_tower_pass'
  | 'daily_pass'
  | 'rival_ping'
  | 'world_record_broken'
  | 'admin_alert';

/**
 * Map push types to notification_type for user_notifications table (N-7)
 */
const NOTIFICATION_TYPE_MAP: Record<PushNotificationType, string> = {
  friend_request: 'social',
  friend_accepted: 'social',
  game_invite: 'social',
  direct_message: 'social',
  challenge_accepted: 'social',
  challenge_declined: 'social',
  challenge_result: 'social',
  async_challenge_received: 'social',
  async_challenge_result: 'social',
  gift_received: 'social',
  turn_reminder: 'social',
  word_tower_wreck: 'social',
  word_tower_pass: 'social',
  daily_pass: 'social',
  rival_ping: 'social',
  world_record_broken: 'social',
  admin_alert: 'system',
  achievement: 'achievement',
  daily_challenge: 'system',
  level_up: 'achievement',
  season_start: 'system',
  curator_assigned: 'system',
};

/**
 * Autonyms for the five supported languages — used so a curator-assigned push
 * names the curated language in its OWN script (e.g. "עברית", "日本語"),
 * which reads naturally regardless of the recipient's own UI locale.
 */
export const LANGUAGE_AUTONYMS: Record<string, string> = {
  en: 'English',
  he: 'עברית',
  sv: 'Svenska',
  ja: '日本語',
  es: 'Español',
};

/**
 * Batch-fetch locales for many recipients in a single profiles query.
 * Used by hot fan-out paths (game-end emit*, hourly cron) to avoid the
 * N+1 round-trip pattern that saturated the Supabase semaphore (Sentry
 * 136). Mirrors getUserLocale's chain in-process — chosen language
 * (profiles.language) wins; falls back to country_code heuristic; then
 * 'en'. Single round-trip cost: same query plus one extra column.
 */
export async function getUserLocalesBatch(
  userIds: readonly string[]
): Promise<Map<string, PushLocale>> {
  const map = new Map<string, PushLocale>();
  if (userIds.length === 0) return map;
  try {
    if (!isSupabaseConfigured()) return map;
    const supabase = getSupabase();
    if (!supabase) return map;

    const unique = Array.from(new Set(userIds));
    const { data, error } = await supabase
      .from('profiles')
      .select('id, language, country_code')
      .in('id', unique);

    if (error || !data) return map;
    for (const row of data as Array<{ id: string; language: string | null; country_code: string | null }>) {
      if (isPushLocale(row.language)) {
        map.set(row.id, row.language);
        continue;
      }
      const fromCountry = countryToLocale(row.country_code);
      map.set(row.id, fromCountry ?? 'en');
    }
  } catch {
    /* fail-open: callers fall back to per-user getUserLocale */
  }
  return map;
}

/**
 * Resolve recipient's push locale: chosen language, else heuristic.
 *
 *   profiles.language → country_code heuristic → 'en'
 *
 * profiles.language is the user's *chosen* UI language (written by
 * /api/user/language from LanguageContext). game_sessions.language is the
 * puzzle dictionary the user picked, NOT their UI language — a Hebrew
 * speaker playing the English daily puzzle would otherwise get an English
 * push, so it's deliberately excluded from the chain. country_code is a
 * pure heuristic, used only when no chosen language exists. Fallback paths
 * log at debug-level only — they're benign defaults, not errors, and were
 * adding noise to Sentry (JAVASCRIPT-NEXTJS-148).
 */
export async function getUserLocale(userId: string): Promise<PushLocale> {
  try {
    if (!isSupabaseConfigured()) return 'en';
    const supabase = getSupabase();
    if (!supabase) return 'en';

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('language, country_code')
      .eq('id', userId)
      .maybeSingle();

    if (profileError) {
      logger.warn('PUSH_TRIGGER', 'profiles lookup failed — defaulting to en', { userId, error: profileError.message });
      return 'en';
    }

    if (isPushLocale(profile?.language)) return profile.language as PushLocale;

    // No chosen language — fall back to country_code heuristic.
    const fromCountry = countryToLocale(profile?.country_code);
    if (fromCountry) {
      logger.debug('PUSH_TRIGGER', 'profiles.language NULL — fell back to country_code', { userId, country: profile?.country_code });
      return fromCountry;
    }

    logger.debug('PUSH_TRIGGER', 'profiles.language NULL and no country signal — defaulting to en', { userId });
    return 'en';
  } catch (err) {
    logger.error('PUSH_TRIGGER', `getUserLocale threw: ${(err as Error).message}`, { userId });
    return 'en';
  }
}

/**
 * Save notification to user_notifications table for in-app history
 */
async function saveNotificationHistory(
  userId: string,
  type: string,
  payload: FCMPayload,
  deepLink?: string,
  senderId?: string,
  relatedEntityType?: string
): Promise<void> {
  try {
    if (!isSupabaseConfigured()) return;

    const supabase = getSupabase();
    if (!supabase) return;

    const { error } = await supabase.from('user_notifications').insert({
      user_id: userId,
      notification_type: NOTIFICATION_TYPE_MAP[type as PushNotificationType] || 'system',
      title: payload.title,
      body: payload.body,
      action_url: deepLink,
      push_sent: true,
      push_sent_at: new Date().toISOString(),
      ...(senderId && { sender_id: senderId }),
      ...(relatedEntityType && { related_entity_type: relatedEntityType }),
    });

    if (error) {
      logger.warn('PUSH_TRIGGER', `Failed to save notification history: ${error.message}`);
    }
  } catch (error) {
    logger.error('PUSH_TRIGGER', `Error saving notification history: ${(error as Error).message}`);
  }
}

/**
 * Delivery mode per notification-policy matrix:
 *  - 'both': relational + time-sensitive (push + in-app row)
 *  - 'push_only': scheduled nudge, no in-app surface after open (daily reminder)
 *  - 'in_app_only': self-generated celebration / low-value alert (achievement, level-up, challenge declined)
 */
export type DeliveryMode = 'both' | 'push_only' | 'in_app_only';

/**
 * Map push types → user preference category. Unmapped types (achievement,
 * level_up) are master-gated only.
 */
type PreferenceCategory =
  | 'daily_challenge'
  | 'streak_warning'
  | 'friend_invites'
  | 'weekly_summary';

const CATEGORY_MAP: Partial<Record<PushNotificationType, PreferenceCategory>> = {
  daily_challenge: 'daily_challenge',
  daily_pass: 'daily_challenge',
  friend_request: 'friend_invites',
  friend_accepted: 'friend_invites',
  game_invite: 'friend_invites',
  challenge_accepted: 'friend_invites',
  challenge_declined: 'friend_invites',
  gift_received: 'friend_invites',
  direct_message: 'friend_invites',
  turn_reminder: 'friend_invites',
  rival_ping: 'friend_invites',
};

/**
 * Returns true if push should be sent for this (user, type). Loads row from
 * user_notification_preferences; missing row = defaults (all on except
 * weekly_summary). Fail-open on query errors — we'd rather deliver than drop.
 */
export async function isPushAllowed(
  userId: string,
  type: PushNotificationType
): Promise<boolean> {
  try {
    if (!isSupabaseConfigured()) return true;
    const supabase = getSupabase();
    if (!supabase) return true;

    const { data, error } = await supabase
      .from('user_notification_preferences')
      .select('push_enabled, daily_challenge, streak_warning, friend_invites, weekly_summary')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      logger.warn('PUSH_TRIGGER', `Preference lookup failed, allowing send: ${error.message}`);
      return true;
    }

    if (!data) return true; // no row → defaults (all on)

    if (data.push_enabled === false) return false;

    const category = CATEGORY_MAP[type];
    if (!category) return true; // unmapped type → master-only

    return data[category] !== false;
  } catch (error) {
    logger.error('PUSH_TRIGGER', `isPushAllowed error: ${(error as Error).message}`);
    return true;
  }
}

/** Lets the open app tell a friend's game invite apart from other social rows. */
export const FRIEND_CHALLENGE_ENTITY = 'friend_challenge';
/** Tags the history row of a live friend-challenge result so the in-app host can recognise it. */
export const CHALLENGE_RESULT_ENTITY = 'challenge_result';

export async function triggerPush(
  userId: string,
  type: PushNotificationType,
  payload: FCMPayload,
  mode: DeliveryMode = 'both',
  senderId?: string,
  relatedEntityType?: string
): Promise<void> {
  try {
    const db = senderId ? getSupabase() : null;
    if (db && senderId && !(await mayNotify(db, senderId, userId))) return;
    const jobs: Promise<unknown>[] = [];
    // In-app toast on every connected socket in `user:<id>` (Redis adapter).
    // Skip FCM when they're already in the app so they don't also get a push
    // banner; background clients have no socket (mobile disconnects on hide).
    if (mode !== 'push_only') {
      let avatar: import('@/shared/types/customAvatar').CustomAvatarConfig | null | undefined;
      if (senderId) {
        try {
          const profile = await getUserProfile(senderId);
          avatar = profile?.avatar?.customAvatar ?? null;
        } catch {
          avatar = null;
        }
      }
      emitLiveNotice(userId, {
        type,
        title: payload.title,
        body: payload.body,
        deepLink: payload.data?.deepLink,
        senderId,
        avatar,
      });
    }
    if (mode !== 'in_app_only') {
      const allowed = await isPushAllowed(userId, type);
      const live = userHasLiveSocket(userId);
      if (allowed && !live) jobs.push(sendToUser(userId, payload));
    }
    if (mode !== 'push_only') {
      jobs.push(saveNotificationHistory(userId, type, payload, payload.data?.deepLink, senderId, relatedEntityType));
    }
    await Promise.allSettled(jobs);
  } catch (error) {
    logger.error('PUSH_TRIGGER', `Trigger failed for ${type}: ${(error as Error).message}`);
  }
}
