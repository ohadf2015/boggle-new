/**
 * Admin reports page, Look A ("case file"): one card per reporter→reported pair, with both
 * players' basics, what passed between them, a timeline, and flags that help judge the report.
 * Pure: the route fetches the rows (lib/admin/reportCaseData.ts) and this builds the cards.
 */
import { personName, type ReportRow } from './playerReports';

/** A report that follows the reporter's own ping this fast is flagged. */
export const AFTER_OWN_PING_WINDOW_S = 120;
const TIMELINE_MAX = 12;
const MESSAGE_MAX_CHARS = 160;
const PING_PREFIX = 'rival_ping:';

export interface ProfileRow {
  id: string;
  username?: string | null;
  display_name?: string | null;
  created_at?: string | null;
  current_level?: number | null;
  total_games?: number | null;
  last_seen_at?: string | null;
  is_banned?: boolean | null;
}
export interface PingRow { sender_id: string; user_id: string; related_entity_type: string; created_at: string }
export interface MessageRow { sender_id: string; recipient_id: string; message: string | null; created_at: string }
export interface FriendRow { user_id: string; friend_id: string; status: string; created_at?: string | null }
export interface SharedGame { a: string; b: string; at: string }
export interface MembershipRow { student_id: string; classroom_id: string }
export interface ActionRow {
  id: string;
  target_player_id: string;
  action_type: string;
  created_at: string;
  expires_at: string | null;
  is_active: boolean;
  other_player_id?: string | null;
  report_ids?: string[] | null;
}
export interface ReportLite { id: string; reporter_id: string | null; target_user_id: string | null; created_at: string }

export interface CaseInputs {
  rows: ReportRow[];
  profiles: ProfileRow[];
  allReports: ReportLite[];
  pings: PingRow[];
  messages: MessageRow[];
  friends: FriendRow[];
  sharedGames: SharedGame[];
  memberships: MembershipRow[];
  actions: ActionRow[];
  dmMessages: Array<{ id: string; message: string | null }>;
}

export interface ActionView { id: string; type: string; createdAt: string; expiresAt: string | null; otherPlayerId: string | null; active: boolean }
export interface CasePerson {
  id: string;
  name: string;
  joinedAt: string | null;
  level: number | null;
  games: number | null;
  lastSeenAt: string | null;
  reportsMade: number;
  reportsReceived: number;
  distinctReporters: number;
  pingsSent: number;
  banned: boolean;
  actions: ActionView[];
}
export type Side = 'reporter' | 'reported';
export type TimelineEvent =
  | { kind: 'ping'; at: string; from: Side; pingId: string }
  | { kind: 'message'; at: string; from: Side; text: string }
  | { kind: 'game'; at: string }
  | { kind: 'friends'; at: string; status: string }
  | { kind: 'report'; at: string };
export interface PatternHit { name: string; at: string; seconds: number }
export interface ReportCase {
  key: string;
  reportIds: string[];
  status: string;
  reason: string;
  targetType: string;
  context: string | null;
  gameCode: string | null;
  firstAt: string;
  lastAt: string;
  reporter: CasePerson | null;
  reported: CasePerson | null;
  excerpt: { text: string; senderName: string | null } | null;
  between: {
    pingsToReporter: number;
    pingsFromReporter: number;
    messagesToReporter: number;
    messagesFromReporter: number;
    gamesTogether: number;
    friendStatus: string | null;
    sameClass: boolean;
  };
  timeline: TimelineEvent[];
  flags: { noContact: boolean; afterOwnPingSeconds: number | null; reporterPattern: PatternHit[] };
}

const ms = (iso: string) => new Date(iso).getTime();
const clip = (s: string) => (s.length > MESSAGE_MAX_CHARS ? `${s.slice(0, MESSAGE_MAX_CHARS - 1)}…` : s);
const isPing = (p: PingRow) => p.related_entity_type?.startsWith(PING_PREFIX);

function snapshotExcerpt(snapshot: unknown): { text: string; senderName: string | null } | null {
  if (!snapshot || typeof snapshot !== 'object') return null;
  const s = snapshot as { message?: unknown; senderName?: unknown };
  if (typeof s.message !== 'string' || !s.message.trim()) return null;
  return { text: s.message, senderName: typeof s.senderName === 'string' ? s.senderName : null };
}

/** Seconds from the reporter's latest ping to `target` before `at`, if within the window. */
function secondsAfterOwnPing(pings: PingRow[], reporter: string, target: string, at: string): number | null {
  const t = ms(at);
  let best: number | null = null;
  for (const p of pings) {
    if (p.sender_id !== reporter || p.user_id !== target || !isPing(p)) continue;
    const d = (t - ms(p.created_at)) / 1000;
    if (d >= 0 && d <= AFTER_OWN_PING_WINDOW_S && (best === null || d < best)) best = d;
  }
  return best === null ? null : Math.round(best);
}

export function buildReportCases(input: CaseInputs, now = new Date()): ReportCase[] {
  const profileById = new Map(input.profiles.map((p) => [p.id, p]));
  const dmById = new Map(input.dmMessages.map((m) => [m.id, m]));
  const nameOf = (id: string) => personName(profileById.get(id)) ?? id.slice(0, 8);

  const person = (id: string | null): CasePerson | null => {
    if (!id) return null;
    const p = profileById.get(id);
    const received = input.allReports.filter((r) => r.target_user_id === id);
    return {
      id,
      name: nameOf(id),
      joinedAt: p?.created_at ?? null,
      level: p?.current_level ?? null,
      games: p?.total_games ?? null,
      lastSeenAt: p?.last_seen_at ?? null,
      reportsMade: input.allReports.filter((r) => r.reporter_id === id).length,
      reportsReceived: received.length,
      distinctReporters: new Set(received.map((r) => r.reporter_id).filter(Boolean)).size,
      pingsSent: input.pings.filter((x) => x.sender_id === id && isPing(x)).length,
      banned: p?.is_banned === true,
      actions: input.actions
        .filter((a) => a.target_player_id === id)
        .map((a) => ({
          id: a.id,
          type: a.action_type,
          createdAt: a.created_at,
          expiresAt: a.expires_at,
          otherPlayerId: a.other_player_id ?? null,
          active: a.is_active && (!a.expires_at || ms(a.expires_at) > now.getTime()),
        }))
        .sort((x, y) => ms(y.createdAt) - ms(x.createdAt)),
    };
  };

  // Group: player reports from the same reporter on the same player with the same reason and status.
  const groups = new Map<string, ReportRow[]>();
  for (const r of input.rows) {
    const key = r.target_type === 'user' ? `${r.reporter_id}|${r.target_user_id}|${r.reason}|${r.status}` : `one|${r.id}`;
    groups.set(key, [...(groups.get(key) ?? []), r]);
  }

  const cases: ReportCase[] = [];
  for (const [key, rs] of groups) {
    const sorted = [...rs].sort((a, b) => ms(a.created_at) - ms(b.created_at));
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    const rep = first.reporter_id;
    const tgt = first.target_user_id;

    let excerpt = snapshotExcerpt(first.message_snapshot);
    if (!excerpt && first.target_type === 'direct_message' && first.target_ref) {
      const dm = dmById.get(first.target_ref);
      if (dm?.message) excerpt = { text: dm.message, senderName: null };
    }

    const pair = (a: string | null, b: string | null) => (x: { sender_id: string }, y: string) => x.sender_id === a && y === b;
    const pings = rep && tgt ? input.pings.filter((p) => isPing(p) && ((p.sender_id === rep && p.user_id === tgt) || (p.sender_id === tgt && p.user_id === rep))) : [];
    const msgs = rep && tgt ? input.messages.filter((m) => (m.sender_id === rep && m.recipient_id === tgt) || (m.sender_id === tgt && m.recipient_id === rep)) : [];
    const games = rep && tgt ? input.sharedGames.filter((g) => (g.a === rep && g.b === tgt) || (g.a === tgt && g.b === rep)) : [];
    const friendRow = rep && tgt ? input.friends.find((f) => (f.user_id === rep && f.friend_id === tgt) || (f.user_id === tgt && f.friend_id === rep)) : undefined;
    const classesOf = (id: string | null) => new Set(input.memberships.filter((m) => m.student_id === id).map((m) => m.classroom_id));
    const repClasses = classesOf(rep);
    const sameClass = [...classesOf(tgt)].some((c) => repClasses.has(c));
    const fromRep = pair(rep, tgt);
    const fromTgt = pair(tgt, rep);

    const between = {
      pingsToReporter: pings.filter((p) => fromTgt(p, p.user_id)).length,
      pingsFromReporter: pings.filter((p) => fromRep(p, p.user_id)).length,
      messagesToReporter: msgs.filter((m) => fromTgt(m, m.recipient_id)).length,
      messagesFromReporter: msgs.filter((m) => fromRep(m, m.recipient_id)).length,
      gamesTogether: games.length,
      friendStatus: friendRow?.status ?? null,
      sameClass,
    };

    const side = (id: string): Side => (id === rep ? 'reporter' : 'reported');
    const events: TimelineEvent[] = [
      ...pings.map((p): TimelineEvent => ({ kind: 'ping', at: p.created_at, from: side(p.sender_id), pingId: p.related_entity_type.slice(PING_PREFIX.length) })),
      ...msgs.map((m): TimelineEvent => ({ kind: 'message', at: m.created_at, from: side(m.sender_id), text: clip(m.message ?? '') })),
      ...games.map((g): TimelineEvent => ({ kind: 'game', at: g.at })),
      ...(friendRow?.created_at ? [{ kind: 'friends', at: friendRow.created_at, status: friendRow.status } as TimelineEvent] : []),
      ...sorted.map((r): TimelineEvent => ({ kind: 'report', at: r.created_at })),
    ].sort((a, b) => ms(a.at) - ms(b.at));
    const timeline = events.slice(-TIMELINE_MAX);

    const afterOwnPingSeconds = rep && tgt ? secondsAfterOwnPing(input.pings, rep, tgt, first.created_at) : null;
    const reporterPattern: PatternHit[] = [];
    if (rep) {
      for (const other of input.allReports) {
        if (other.reporter_id !== rep || !other.target_user_id || other.target_user_id === tgt) continue;
        const s = secondsAfterOwnPing(input.pings, rep, other.target_user_id, other.created_at);
        if (s !== null) reporterPattern.push({ name: nameOf(other.target_user_id), at: other.created_at, seconds: s });
      }
      reporterPattern.sort((a, b) => ms(b.at) - ms(a.at));
    }
    const noContact =
      first.target_type === 'user' &&
      !!tgt &&
      between.pingsToReporter === 0 &&
      between.messagesToReporter === 0 &&
      between.gamesTogether === 0 &&
      between.friendStatus !== 'accepted';

    cases.push({
      key,
      reportIds: sorted.map((r) => r.id),
      status: first.status,
      reason: first.reason,
      targetType: first.target_type,
      context: first.context,
      gameCode: first.game_code,
      firstAt: first.created_at,
      lastAt: last.created_at,
      reporter: person(rep),
      reported: person(tgt),
      excerpt,
      between,
      timeline,
      flags: { noContact, afterOwnPingSeconds, reporterPattern },
    });
  }
  return cases.sort((a, b) => ms(b.lastAt) - ms(a.lastAt));
}
