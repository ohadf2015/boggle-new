import { describe, it, expect } from 'vitest';
import { buildReportCases, type CaseInputs } from '../reportCases';
import type { ReportRow } from '../playerReports';

const RUT = '11111111-1111-4111-8111-111111111111';
const EITAN = '22222222-2222-4222-8222-222222222222';
const NACHMI = '33333333-3333-4333-8333-333333333333';
const NOW = new Date('2026-12-14T18:00:00Z');

const report = (id: string, over: Partial<ReportRow> = {}): ReportRow => ({
  id,
  reporter_id: RUT,
  target_user_id: EITAN,
  target_type: 'user',
  target_ref: null,
  game_code: null,
  message_snapshot: null,
  reason: 'harassment',
  context: 'rival_ping',
  status: 'pending',
  created_at: '2026-12-14T17:44:59Z',
  reviewed_at: null,
  admin_notes: null,
  ...over,
});

function inputs(over: Partial<CaseInputs> = {}): CaseInputs {
  const rows = [report('r1'), report('r2', { created_at: '2026-12-14T17:45:05Z' })];
  return {
    rows,
    profiles: [
      { id: RUT, display_name: 'Rut', created_at: '2026-11-29T10:00:00Z', current_level: 71, total_games: 120, last_seen_at: '2026-12-14T17:50:00Z' },
      { id: EITAN, display_name: 'Eitan', created_at: '2026-11-10T10:00:00Z', current_level: 4, total_games: 3, last_seen_at: '2026-11-24T10:00:00Z' },
      { id: NACHMI, display_name: 'Nachmi' },
    ],
    allReports: [
      ...rows.map((r) => ({ id: r.id, reporter_id: r.reporter_id, target_user_id: r.target_user_id, created_at: r.created_at })),
      { id: 'r0', reporter_id: RUT, target_user_id: NACHMI, created_at: '2026-12-09T20:04:40Z' },
    ],
    pings: [
      { sender_id: RUT, user_id: EITAN, related_entity_type: 'rival_ping:beat_you', created_at: '2026-12-14T17:44:53Z' },
      { sender_id: RUT, user_id: NACHMI, related_entity_type: 'rival_ping:beat_you', created_at: '2026-12-09T20:04:32Z' },
    ],
    messages: [],
    friends: [],
    sharedGames: [],
    memberships: [],
    actions: [],
    dmMessages: [],
    ...over,
  };
}

describe('buildReportCases', () => {
  it('GIVEN two reports on the same player seconds apart THEN they form one case', () => {
    const cases = buildReportCases(inputs(), NOW);
    expect(cases).toHaveLength(1);
    expect(cases[0].reportIds).toEqual(['r1', 'r2']);
    expect(cases[0].firstAt).toBe('2026-12-14T17:44:59Z');
    expect(cases[0].lastAt).toBe('2026-12-14T17:45:05Z');
  });

  it('shows both players’ basics and report counts', () => {
    const [c] = buildReportCases(inputs(), NOW);
    expect(c.reporter).toMatchObject({ name: 'Rut', level: 71, games: 120, reportsMade: 3, reportsReceived: 0, pingsSent: 2 });
    expect(c.reported).toMatchObject({ name: 'Eitan', level: 4, games: 3, reportsReceived: 2, distinctReporters: 1, pingsSent: 0, lastSeenAt: '2026-11-24T10:00:00Z' });
  });

  it('flags a reported player who never contacted the reporter, and a report that followed the reporter’s own ping', () => {
    const [c] = buildReportCases(inputs(), NOW);
    expect(c.between).toEqual({ pingsToReporter: 0, pingsFromReporter: 1, messagesToReporter: 0, messagesFromReporter: 0, gamesTogether: 0, friendStatus: null, sameClass: false });
    expect(c.flags.noContact).toBe(true);
    expect(c.flags.afterOwnPingSeconds).toBe(6);
    expect(c.flags.reporterPattern).toEqual([{ name: 'Nachmi', at: '2026-12-09T20:04:40Z', seconds: 8 }]);
  });

  it('builds a timeline of what passed between them, oldest first', () => {
    const [c] = buildReportCases(inputs(), NOW);
    expect(c.timeline).toEqual([
      { kind: 'ping', at: '2026-12-14T17:44:53Z', from: 'reporter', pingId: 'beat_you' },
      { kind: 'report', at: '2026-12-14T17:44:59Z' },
      { kind: 'report', at: '2026-12-14T17:45:05Z' },
    ]);
  });

  it('GIVEN real contact from the reported player THEN no "no contact" flag, and messages appear clipped', () => {
    const long = 'x'.repeat(300);
    const [c] = buildReportCases(
      inputs({
        messages: [{ sender_id: EITAN, recipient_id: RUT, message: long, created_at: '2026-12-14T17:40:00Z' }],
        friends: [{ user_id: RUT, friend_id: EITAN, status: 'accepted', created_at: '2026-12-01T00:00:00Z' }],
        sharedGames: [{ a: EITAN, b: RUT, at: '2026-12-10T00:00:00Z' }],
        memberships: [{ student_id: RUT, classroom_id: 'c1' }, { student_id: EITAN, classroom_id: 'c1' }],
      }),
      NOW,
    );
    expect(c.flags.noContact).toBe(false);
    expect(c.between).toMatchObject({ messagesToReporter: 1, gamesTogether: 1, friendStatus: 'accepted', sameClass: true });
    const msg = c.timeline.find((e) => e.kind === 'message');
    expect(msg).toMatchObject({ from: 'reported' });
    expect((msg as { text: string }).text.length).toBe(160);
  });

  it('keeps reports with different statuses, and message reports, as separate cases', () => {
    const rows = [report('r1'), report('r2', { status: 'dismissed' }), report('r3', { target_type: 'direct_message' }), report('r4', { target_type: 'direct_message' })];
    expect(buildReportCases(inputs({ rows }), NOW)).toHaveLength(4);
  });

  it('marks only unexpired active actions as active', () => {
    const [c] = buildReportCases(
      inputs({
        actions: [
          { id: 'a1', target_player_id: EITAN, action_type: 'mute_pings', created_at: '2026-12-14T17:00:00Z', expires_at: '2026-12-21T17:00:00Z', is_active: true },
          { id: 'a2', target_player_id: EITAN, action_type: 'suspend', created_at: '2026-12-01T00:00:00Z', expires_at: '2026-12-02T00:00:00Z', is_active: true },
        ],
      }),
      NOW,
    );
    expect(c.reported?.actions.map((a) => [a.id, a.active])).toEqual([['a1', true], ['a2', false]]);
  });
});
