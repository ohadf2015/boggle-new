import { translatePush } from '../utils/pushTranslations';
import { mascotImageUrl } from '../services/pushNotificationService';
import { type RivalPingId, pingEntityType } from '@/lib/rivals/pings';
import { isSupabaseConfigured, getSupabase } from './supabase';
import logger from '../utils/logger';
import type { FCMPayload } from './fcmService';
import { getUserLocale, triggerPush } from './pushTriggersCore';

/**
 * Notify defender that an attacker wrecked part of their Word Tower.
 * Fired server-side after the wreck row is inserted; the defender receives this
 * while offline (applies on next session start). Includes attacker display name
 * and damage (floors lost) so the push tells the full story without requiring
 * the app to fetch context.
 */
export async function notifyWordTowerWreck(
  defenderUserId: string,
  attackerUsername: string,
  damageFloors: number,
  attackerUserId?: string
): Promise<void> {
  const locale = await getUserLocale(defenderUserId);
  return triggerPush(defenderUserId, 'word_tower_wreck', {
    title: translatePush(locale, 'wordTowerWreck.title'),
    body: translatePush(locale, 'wordTowerWreck.body', { attacker: attackerUsername, damage: damageFloors }),
    imageUrl: mascotImageUrl('crying'),
    data: {
      type: 'word_tower_wreck',
      deepLink: '/word-tower',
    },
  }, 'both', attackerUserId);
}

/**
 * Notify a rival that an attacker's tower just exceeded their best height.
 * Fired server-side when a wreck push also results in the attacker surpassing
 * the defender's previous high score. Celebrates the competitive moment.
 */
export async function notifyWordTowerPass(
  rivalUserId: string,
  passerUsername: string,
  passerUserId?: string
): Promise<void> {
  const locale = await getUserLocale(rivalUserId);
  return triggerPush(rivalUserId, 'word_tower_pass', {
    title: translatePush(locale, 'wordTowerPass.title'),
    body: translatePush(locale, 'wordTowerPass.body', { passer: passerUsername }),
    imageUrl: mascotImageUrl('celebration'),
    data: {
      type: 'word_tower_pass',
      deepLink: '/word-tower',
    },
  }, 'both', passerUserId);
}

/** Someone moved ahead of you on today's daily board. The caller caps it at one per day per recipient. */
export async function notifyDailyPass(
  victimUserId: string,
  passerName: string,
  gap: number,
  date: string,
  passerUserId?: string
): Promise<void> {
  const locale = await getUserLocale(victimUserId);
  return triggerPush(victimUserId, 'daily_pass', {
    title: translatePush(locale, 'dailyPass.title', { passer: passerName }),
    body: translatePush(locale, 'dailyPass.body', { passer: passerName, gap }),
    imageUrl: mascotImageUrl('celebration'),
    data: {
      type: 'daily_pass',
      deepLink: '/daily',
    },
  }, 'both', passerUserId, `daily_pass:${date}`);
}

/** A canned taunt from one rival to another. The route has already checked blocks, students and limits. */
export async function notifyRivalPing(
  targetUserId: string,
  senderName: string,
  senderUserId: string,
  pingId: RivalPingId
): Promise<void> {
  const locale = await getUserLocale(targetUserId);
  return triggerPush(targetUserId, 'rival_ping', {
    title: translatePush(locale, 'rivalPing.title', { sender: senderName }),
    body: translatePush(locale, `rivalPing.body.${pingId}`),
    imageUrl: mascotImageUrl('celebration'),
    data: {
      type: 'rival_ping',
      deepLink: `/player/${senderUserId}`,
      pingId,
    },
  }, 'both', senderUserId, pingEntityType(pingId));
}

export async function notifyRecordBroken(
  previousHolderId: string,
  newHolderName: string,
  recordKey: string,
  newHolderId?: string
): Promise<void> {
  const locale = await getUserLocale(previousHolderId);
  return triggerPush(previousHolderId, 'world_record_broken', {
    title: translatePush(locale, 'worldRecord.title'),
    body: translatePush(locale, 'worldRecord.body', {
      name: newHolderName,
      mode: translatePush(locale, `worldRecord.mode.${recordKey}`),
    }),
    imageUrl: mascotImageUrl('crying'),
    data: {
      type: 'world_record_broken',
      deepLink: '/leaderboard?tab=records',
      recordKey,
    },
  }, 'both', newHolderId);
}

/**
 * Push an admin-bell notice to every admin's devices. The bell row is the in-app copy,
 * so this is push only.
 */
export async function notifyAdminAlert(notice: { title: string; body?: string; link?: string }): Promise<void> {
  try {
    const supabase = isSupabaseConfigured() ? getSupabase() : null;
    if (!supabase) return;
    const { data, error } = await supabase.from('profiles').select('id').eq('is_admin', true);
    if (error) {
      logger.warn('PUSH_TRIGGER', `Admin lookup failed: ${error.message}`);
      return;
    }
    const payload: FCMPayload = {
      title: notice.title,
      body: notice.body ?? '',
      data: { type: 'admin_alert', deepLink: notice.link ?? '/admin' },
    };
    await Promise.allSettled(((data ?? []) as Array<{ id: string }>).map((a) => triggerPush(a.id, 'admin_alert', payload, 'push_only')));
  } catch (error) {
    logger.error('PUSH_TRIGGER', `Admin alert failed: ${(error as Error).message}`);
  }
}
