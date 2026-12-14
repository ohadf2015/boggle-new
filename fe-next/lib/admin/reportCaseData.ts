/**
 * Reads everything a report case card needs (lib/admin/reportCases.ts) for one page of reports.
 * Server-only, service-role client, after verifyAdminAuth. Any failed lookup fails the whole read,
 * so the card never shows a zero that only means "couldn't check".
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { isUuid, type ReportRow } from './playerReports';
import type { ActionRow, CaseInputs, FriendRow, MembershipRow, MessageRow, PingRow, ProfileRow, ReportLite, SharedGame } from './reportCases';

type Db = Pick<SupabaseClient, 'from'>;
type Res<T> = { data: T[] | null; error: { message: string } | null };

/** Rooms reuse codes, so two results only count as one game when they ended this close together. */
const SAME_GAME_MS = 30 * 60 * 1000;
const RECENT_GAME_CODES = 300;

const uniq = (xs: Array<string | null | undefined>) => [...new Set(xs.filter((x): x is string => !!x))];

function need<T>(res: Res<T>, what: string): T[] {
  if (res.error) throw new Error(`${what}: ${res.error.message}`);
  return res.data ?? [];
}

export async function fetchCaseInputs(db: Db, rows: ReportRow[]): Promise<CaseInputs> {
  const reporters = uniq(rows.map((r) => r.reporter_id));
  const targets = uniq(rows.map((r) => r.target_user_id));
  const ids = uniq([...reporters, ...targets]);
  const dmIds = uniq(rows.filter((r) => r.target_type === 'direct_message' && isUuid(r.target_ref)).map((r) => r.target_ref));
  const none = Promise.resolve({ data: [], error: null });
  if (!ids.length) {
    return { rows, profiles: [], allReports: [], pings: [], messages: [], friends: [], sharedGames: [], memberships: [], actions: [], dmMessages: [] };
  }
  const list = ids.join(',');

  const [reportsRes, pingsRes, messagesRes, friendsRes, membershipsRes, actionsRes, dmsRes, targetGamesRes] = await Promise.all([
    db.from('user_reports').select('id, reporter_id, target_user_id, created_at').or(`reporter_id.in.(${list}),target_user_id.in.(${list})`).limit(2000),
    db
      .from('user_notifications')
      .select('sender_id, user_id, related_entity_type, created_at')
      .in('sender_id', ids)
      .like('related_entity_type', 'rival_ping:%')
      .order('created_at', { ascending: false })
      .limit(3000),
    db
      .from('friend_messages')
      .select('sender_id, recipient_id, message, created_at')
      .in('sender_id', ids)
      .in('recipient_id', ids)
      .order('created_at', { ascending: false })
      .limit(1000),
    db.from('friends').select('user_id, friend_id, status, created_at').in('user_id', ids).in('friend_id', ids),
    db.from('classroom_memberships').select('student_id, classroom_id').in('student_id', ids),
    db.from('moderation_actions').select('*').in('target_player_id', ids).order('created_at', { ascending: false }).limit(500),
    dmIds.length ? db.from('friend_messages').select('id, message').in('id', dmIds) : none,
    targets.length
      ? db
          .from('game_results')
          .select('player_id, game_code, created_at')
          .in('player_id', targets)
          .not('game_code', 'is', null)
          .order('created_at', { ascending: false })
          .limit(RECENT_GAME_CODES * 4)
      : none,
  ]);

  const allReports = need(reportsRes as Res<ReportLite>, 'reports');
  const targetGames = need(targetGamesRes as Res<{ player_id: string; game_code: string; created_at: string }>, 'games');
  const codes = uniq(targetGames.map((g) => g.game_code)).slice(0, RECENT_GAME_CODES);

  const profileIds = uniq([...ids, ...allReports.flatMap((r) => [r.reporter_id, r.target_user_id])]);
  const [profilesRes, reporterGamesRes] = await Promise.all([
    db
      .from('profiles')
      .select('id, username, display_name, created_at, current_level, total_games, last_seen_at, is_banned')
      .in('id', profileIds),
    codes.length && reporters.length
      ? db.from('game_results').select('player_id, game_code, created_at').in('game_code', codes).in('player_id', ids).limit(2000)
      : none,
  ]);

  const reporterGames = need(reporterGamesRes as Res<{ player_id: string; game_code: string; created_at: string }>, 'shared games');
  const sharedGames: SharedGame[] = [];
  for (const g of targetGames) {
    for (const h of reporterGames) {
      if (h.game_code !== g.game_code || h.player_id === g.player_id) continue;
      if (Math.abs(new Date(h.created_at).getTime() - new Date(g.created_at).getTime()) > SAME_GAME_MS) continue;
      sharedGames.push({ a: g.player_id, b: h.player_id, at: g.created_at });
    }
  }

  return {
    rows,
    profiles: need(profilesRes as Res<ProfileRow>, 'profiles'),
    allReports,
    pings: need(pingsRes as Res<PingRow>, 'pings'),
    messages: need(messagesRes as Res<MessageRow>, 'messages'),
    friends: need(friendsRes as Res<FriendRow>, 'friends'),
    sharedGames,
    memberships: need(membershipsRes as Res<MembershipRow>, 'classes'),
    actions: need(actionsRes as Res<ActionRow>, 'admin actions'),
    dmMessages: need(dmsRes as Res<{ id: string; message: string | null }>, 'reported messages'),
  };
}
