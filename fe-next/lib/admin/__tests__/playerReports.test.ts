import { describe, it, expect } from 'vitest';
import { buildPlayerReports, isReportStatus, type ReportRow } from '../playerReports';

const base: ReportRow = {
  id: 'r1', reporter_id: 'a', target_user_id: 'b', target_type: 'user', target_ref: null, game_code: null,
  message_snapshot: null, reason: 'harassment', context: null, status: 'pending', created_at: '2026-12-01T00:00:00Z',
  reviewed_at: null, admin_notes: null,
};

describe('buildPlayerReports', () => {
  it('falls back to a short id when a profile has no name, and null when there is no id', () => {
    const [r] = buildPlayerReports([{ ...base, reporter_id: null, target_user_id: 'abcdef1234' }], [], []);
    expect(r.reporter).toBeNull();
    expect(r.reported).toEqual({ id: 'abcdef1234', name: 'abcdef12' });
  });

  it('prefers display_name over username', () => {
    const [r] = buildPlayerReports([base], [{ id: 'a', username: 'u', display_name: 'Display' }], []);
    expect(r.reporter?.name).toBe('Display');
  });

  it('validates statuses', () => {
    expect(isReportStatus('reviewed')).toBe(true);
    expect(isReportStatus('resolved')).toBe(false);
  });
});
