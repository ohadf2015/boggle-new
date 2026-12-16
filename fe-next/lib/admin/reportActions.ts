/**
 * Admin actions on a reported player, taken from a report case card. Every action is a
 * public.moderation_actions row (enforced by lib/moderation/restrictions.ts) and can be undone.
 * Server-only: callers must have passed verifyAdminAuth and pass the service-role client.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { isUuid } from './playerReports';
import { isPushLocale, translatePush } from '@/backend/utils/pushTranslations';

export const CASE_ACTIONS = ['warn', 'contact_block', 'mute_pings', 'suspend', 'ban'] as const;
export type CaseAction = (typeof CASE_ACTIONS)[number];
export const ACTION_DAYS = [1, 7, 30] as const;
const DEFAULT_DAYS: Partial<Record<CaseAction, number>> = { mute_pings: 7, suspend: 7 };
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_REPORTS = 50;
const REASON = 'player_report';

type Db = Pick<SupabaseClient, 'from'>;

export interface ActionInput {
  action: CaseAction;
  targetId: string;
  otherId: string | null;
  reportIds: string[];
  days: number | null;
}

export function parseActionInput(body: unknown): ActionInput | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  const action = b.action as CaseAction;
  if (!(CASE_ACTIONS as readonly string[]).includes(action as string)) return null;
  if (!isUuid(b.targetId)) return null;
  const reportIds = Array.isArray(b.reportIds) ? b.reportIds : [];
  // A block can also start from the player page, with no report behind it.
  if ((!reportIds.length && action !== 'suspend') || reportIds.length > MAX_REPORTS || !reportIds.every(isUuid)) return null;
  const otherId = b.otherId === undefined || b.otherId === null ? null : b.otherId;
  if (action === 'contact_block' && (!isUuid(otherId) || otherId === b.targetId)) return null;
  let days: number | null = null;
  if (action === 'mute_pings' || action === 'suspend') {
    const d = b.days === undefined ? DEFAULT_DAYS[action] : b.days;
    const openEnded = action === 'suspend' && d === null;
    if (!openEnded && !(ACTION_DAYS as readonly number[]).includes(d as number)) return null;
    days = d as number | null;
  }
  return { action, targetId: b.targetId as string, otherId: action === 'contact_block' ? (otherId as string) : null, reportIds: reportIds as string[], days };
}

function fail(what: string, error: { message: string } | null): never {
  throw new Error(`${what}: ${error?.message ?? 'failed'}`);
}

/** In-app notice in the player's language. Returns its id so an undo can take it back. */
async function sendNotice(db: Db, input: ActionInput, expiresAt: string | null): Promise<string> {
  const { data: profile } = await db.from('profiles').select('language').eq('id', input.targetId).maybeSingle();
  const lang = (profile as { language?: string } | null)?.language;
  const locale = isPushLocale(lang) ? lang : 'en';
  const body =
    input.action === 'warn'
      ? translatePush(locale, 'moderation.warn.body')
      : expiresAt
        ? translatePush(locale, 'moderation.suspend.bodyUntil', {
            date: new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(expiresAt)),
          })
        : translatePush(locale, 'moderation.suspend.body');
  const { data, error } = await db
    .from('user_notifications')
    .insert({
      user_id: input.targetId,
      notification_type: 'system',
      title: translatePush(locale, 'moderation.warn.title'),
      body,
      related_entity_type: input.action === 'warn' ? 'moderation_warning' : 'moderation_suspend',
    })
    .select('id')
    .maybeSingle();
  if (error || !data) fail('notice', error);
  return (data as { id: string }).id;
}

/** Writes the action, its side effects (player notice, ban flag) and marks the reports actioned. */
export async function applyCaseAction(db: Db, adminId: string, input: ActionInput, now = new Date()): Promise<{ actionId: string }> {
  const meta: Record<string, string> = {};

  const expiresAt = input.days ? new Date(now.getTime() + input.days * DAY_MS).toISOString() : null;
  if (input.action === 'warn' || input.action === 'suspend' || input.action === 'ban') {
    meta.notification_id = await sendNotice(db, input, expiresAt);
  }

  const { data: action, error: actionError } = await db
    .from('moderation_actions')
    .insert({
      target_player_id: input.targetId,
      admin_id: adminId,
      action_type: input.action,
      reason: REASON,
      expires_at: expiresAt,
      other_player_id: input.otherId,
      report_ids: input.reportIds,
      meta,
      is_active: true,
    })
    .select('id')
    .maybeSingle();
  if (actionError || !action) {
    if (meta.notification_id) await db.from('user_notifications').delete().eq('id', meta.notification_id);
    fail('action', actionError);
  }
  const actionId = (action as { id: string }).id;

  if (input.action === 'ban') {
    const { error } = await db.from('profiles').update({ is_banned: true, banned_until: null, ban_reason: REASON }).eq('id', input.targetId);
    if (error) fail('ban flag', error);
  }

  if (input.reportIds.length) {
    const { error: reportsError } = await db
      .from('user_reports')
      .update({ status: 'actioned', reviewed_at: now.toISOString() })
      .in('id', input.reportIds);
    if (reportsError) fail('reports', reportsError);
  }

  await db.from('admin_audit_log').insert({
    admin_id: adminId,
    action: `report_${input.action}`,
    target_id: input.targetId,
    target_type: 'player',
    metadata: { action_id: actionId, days: input.days, reports: input.reportIds.length },
  });
  return { actionId };
}

interface StoredAction {
  id: string;
  target_player_id: string;
  action_type: string;
  is_active: boolean;
  report_ids: string[] | null;
  meta: { notification_id?: string } | null;
}

/** Turns an action off. Unread notices are removed; reports with no other live action reopen. */
export async function undoCaseAction(db: Db, adminId: string, actionId: string, now = new Date()): Promise<'undone' | 'not_found'> {
  const { data, error } = await db.from('moderation_actions').select('*').eq('id', actionId).maybeSingle();
  if (error) fail('action', error);
  const action = data as StoredAction | null;
  if (!action) return 'not_found';

  const { error: offError } = await db.from('moderation_actions').update({ is_active: false, resolved_at: now.toISOString() }).eq('id', actionId);
  if (offError) fail('undo', offError);

  if (action.meta?.notification_id) {
    await db.from('user_notifications').delete().eq('id', action.meta.notification_id).eq('read', false);
  }

  if (action.action_type === 'ban') {
    const { data: otherBans } = await db
      .from('moderation_actions')
      .select('id')
      .eq('target_player_id', action.target_player_id)
      .eq('action_type', 'ban')
      .eq('is_active', true);
    if (!(otherBans as unknown[] | null)?.length) {
      const { error: flagError } = await db.from('profiles').update({ is_banned: false, banned_until: null, ban_reason: null }).eq('id', action.target_player_id);
      if (flagError) fail('ban flag', flagError);
    }
  }

  const reportIds = action.report_ids ?? [];
  if (reportIds.length) {
    const { data: still } = await db.from('moderation_actions').select('id').eq('is_active', true).overlaps('report_ids', reportIds);
    if (!(still as unknown[] | null)?.length) {
      await db.from('user_reports').update({ status: 'pending', reviewed_at: null }).in('id', reportIds);
    }
  }

  await db.from('admin_audit_log').insert({
    admin_id: adminId,
    action: `report_undo_${action.action_type}`,
    target_id: action.target_player_id,
    target_type: 'player',
    metadata: { action_id: actionId },
  });
  return 'undone';
}
