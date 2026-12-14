/**
 * Admin "Player reports": shared shapes and checks for public.user_reports (player/message
 * reports: harassment, spam, inappropriate, other). Cards are built in reportCases.ts.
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

export function personName(p: { username?: string | null; display_name?: string | null } | undefined): string | null {
  if (!p) return null;
  return p.display_name?.trim() || p.username?.trim() || null;
}

/** Statuses an admin can set from the list. */
export const SETTABLE_STATUSES: readonly ReportStatus[] = ['pending', 'reviewed', 'actioned', 'dismissed'];

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: unknown): v is string => typeof v === 'string' && UUID.test(v);
