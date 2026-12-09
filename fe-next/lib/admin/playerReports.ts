/**
 * Admin "Player reports" — read model for public.user_reports (player/message
 * reports: harassment, spam, inappropriate, other). Server-side only; callers
 * must have passed verifyAdminAuth. Uses the service-role client, so no new
 * DB policy/RPC is needed.
 */

export const REPORT_STATUSES = ['pending', 'reviewed', 'actioned', 'dismissed'] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const REPORT_REASONS = ['harassment', 'spam', 'inappropriate', 'other'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export function isReportStatus(v: unknown): v is ReportStatus {
  return typeof v === 'string' && (REPORT_STATUSES as readonly string[]).includes(v);
}

export interface ReportRow {
  id: string;
  reporter_id: string | null;
  target_user_id: string | null;
  target_type: 'user' | 'direct_message' | 'room_chat';
  target_ref: string | null;
  game_code: string | null;
  message_snapshot: unknown;
  reason: string;
  context: string | null;
  status: string;
  created_at: string;
  reviewed_at: string | null;
  admin_notes: string | null;
}

export interface ReportPerson {
  id: string;
  name: string;
}

export interface PlayerReport {
  id: string;
  createdAt: string;
  status: string;
  reason: string;
  targetType: string;
  reporter: ReportPerson | null;
  reported: ReportPerson | null;
  /** Reporter's free-text note / where it came from (e.g. rival_ping). */
  context: string | null;
  gameCode: string | null;
  /** Chat excerpt: the room-chat snapshot, or the DM looked up by target_ref. */
  excerpt: { text: string; senderName: string | null } | null;
  reviewedAt: string | null;
  adminNotes: string | null;
}

export function personName(p: { username?: string | null; display_name?: string | null } | undefined): string | null {
  if (!p) return null;
  return p.display_name?.trim() || p.username?.trim() || null;
}

function snapshotExcerpt(snapshot: unknown): { text: string; senderName: string | null } | null {
  if (!snapshot || typeof snapshot !== 'object') return null;
  const s = snapshot as { message?: unknown; senderName?: unknown };
  if (typeof s.message !== 'string' || !s.message.trim()) return null;
  return { text: s.message, senderName: typeof s.senderName === 'string' ? s.senderName : null };
}

export function buildPlayerReports(
  rows: ReportRow[],
  profiles: Array<{ id: string; username?: string | null; display_name?: string | null }>,
  dmMessages: Array<{ id: string; message: string | null }>,
): PlayerReport[] {
  const byId = new Map(profiles.map((p) => [p.id, p]));
  const dmById = new Map(dmMessages.map((m) => [m.id, m]));
  const person = (id: string | null): ReportPerson | null => {
    if (!id) return null;
    return { id, name: personName(byId.get(id)) ?? id.slice(0, 8) };
  };
  return rows.map((r) => {
    let excerpt = snapshotExcerpt(r.message_snapshot);
    if (!excerpt && r.target_type === 'direct_message' && r.target_ref) {
      const dm = dmById.get(r.target_ref);
      if (dm?.message) excerpt = { text: dm.message, senderName: null };
    }
    return {
      id: r.id,
      createdAt: r.created_at,
      status: r.status,
      reason: r.reason,
      targetType: r.target_type,
      reporter: person(r.reporter_id),
      reported: person(r.target_user_id),
      context: r.context,
      gameCode: r.game_code,
      excerpt,
      reviewedAt: r.reviewed_at,
      adminNotes: r.admin_notes,
    };
  });
}

/** Statuses an admin can set from the list. */
export const SETTABLE_STATUSES: readonly ReportStatus[] = ['pending', 'reviewed', 'actioned', 'dismissed'];

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: unknown): v is string => typeof v === 'string' && UUID.test(v);
