/**
 * 56 students were rejected with a generic `server_error` in 7 days and the
 * join route's 500s carried nothing that said WHY — a DB timeout, a saturated
 * connection pool and an unhandled throw all looked identical in PostHog.
 * `classifyJoinServerError` turns the failure into a short, bounded,
 * secret-free tag the route returns as `detail` and the client rides on
 * `student_join_failed` as `server_error_detail`.
 */
import { describe, it, expect } from 'vitest';
import { classifyJoinServerError } from '../joinServerErrorDetail';

describe('classifyJoinServerError', () => {
  it('names the stage alone when there is no error object', () => {
    expect(classifyJoinServerError('service_role_missing')).toBe('service_role_missing');
  });

  it('classifies a PostgREST/pg error by its SQLSTATE code', () => {
    expect(
      classifyJoinServerError('membership_insert', {
        code: '57014',
        message: 'canceling statement due to statement timeout',
      }),
    ).toBe('membership_insert:57014');
  });

  it('classifies a statement timeout with no code as db_timeout', () => {
    expect(
      classifyJoinServerError('unhandled', new Error('canceling statement due to statement timeout')),
    ).toBe('unhandled:db_timeout');
  });

  it('classifies connection and pool failures as db_connection', () => {
    expect(classifyJoinServerError('unhandled', new Error('fetch failed: ECONNREFUSED'))).toBe(
      'unhandled:db_connection',
    );
    expect(
      classifyJoinServerError('unhandled', new Error('remaining connection slots are reserved')),
    ).toBe('unhandled:db_connection');
  });

  it('falls back to the error NAME, never the message — messages can carry internals', () => {
    const detail = classifyJoinServerError('unhandled', new TypeError('secret internals'));
    expect(detail).toBe('unhandled:TypeError');
    expect(detail).not.toContain('secret');
  });

  it('bounds unknown values instead of inventing prose', () => {
    expect(classifyJoinServerError('unhandled', 'a string')).toBe('unhandled:unknown');
    expect(classifyJoinServerError('unhandled', null)).toBe('unhandled:unknown');
  });

  it('stays short enough to ride an analytics event', () => {
    const detail = classifyJoinServerError('membership_insert', {
      code: 'X'.repeat(200),
      message: 'y'.repeat(500),
    });
    expect(detail.length).toBeLessThanOrEqual(64);
  });
});
