/**
 * Classroom join 500s used to be one opaque `server_error`: a DB statement
 * timeout, a saturated connection pool and an unhandled throw were
 * indistinguishable in PostHog (56 students rejected in 7 days, zero
 * diagnosable). This turns the failure into a short, bounded tag the join
 * route returns as `detail` and the client rides on `student_join_failed`
 * as `server_error_detail`.
 *
 * Never carries the raw error message — driver messages can embed
 * connection strings and row data. Only a SQLSTATE code, a coarse hint, or
 * the error's constructor name.
 */

import { isAuthRateLimit } from '@/lib/education/guestStudent';

export type JoinServerErrorStage =
  | 'guest_session_create'
  | 'service_role_missing'
  | 'membership_insert'
  | 'unhandled';

const MAX_DETAIL_LENGTH = 64;

export function classifyJoinServerError(stage: JoinServerErrorStage, err?: unknown): string {
  if (err === undefined) return stage;
  return `${stage}:${hintOf(err)}`.slice(0, MAX_DETAIL_LENGTH);
}

function hintOf(err: unknown): string {
  if (err && typeof err === 'object') {
    if (isAuthRateLimit(err)) return 'rate_limited';
    // PostgREST/pg errors are plain objects: { code: '57014', message, … }.
    const code = (err as { code?: unknown }).code;
    if (typeof code === 'string' && /^[0-9A-Za-z]{3,8}$/.test(code)) return code;
  }
  const message =
    err instanceof Error
      ? err.message
      : err && typeof err === 'object' && typeof (err as { message?: unknown }).message === 'string'
        ? (err as { message: string }).message
        : '';
  if (/time[d]?[\s_-]?out/i.test(message)) return 'db_timeout';
  if (/ECONNREFUSED|ECONNRESET|ETIMEDOUT|connection|fetch failed|socket/i.test(message)) return 'db_connection';
  if (err instanceof Error) return err.name || 'Error';
  return 'unknown';
}
