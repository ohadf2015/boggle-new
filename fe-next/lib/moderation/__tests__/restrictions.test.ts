import { describe, it, expect } from 'vitest';
import { restrictionFrom, socialRestriction, type ModerationRow } from '../restrictions';

const ME = '11111111-1111-4111-8111-111111111111';
const THEM = '22222222-2222-4222-8222-222222222222';
const OTHER = '33333333-3333-4333-8333-333333333333';
const NOW = new Date('2026-12-14T18:00:00Z');
const row = (over: Partial<ModerationRow>): ModerationRow => ({
  action_type: 'suspend',
  expires_at: null,
  other_player_id: null,
  ...over,
});

describe('restrictionFrom', () => {
  it('GIVEN no active actions THEN nothing is restricted', () => {
    expect(restrictionFrom([], THEM, 'ping', NOW)).toBeNull();
  });

  it('GIVEN a social suspension THEN every social send is refused', () => {
    for (const kind of ['ping', 'message', 'friend_request', 'challenge'] as const) {
      expect(restrictionFrom([row({ action_type: 'suspend' })], THEM, kind, NOW)).toBe('suspended');
    }
  });

  it('GIVEN a ban THEN social sends are refused', () => {
    expect(restrictionFrom([row({ action_type: 'ban' })], THEM, 'message', NOW)).toBe('suspended');
  });

  it('GIVEN an expired suspension THEN it no longer applies', () => {
    expect(restrictionFrom([row({ expires_at: '2026-12-14T17:00:00Z' })], THEM, 'ping', NOW)).toBeNull();
  });

  it('GIVEN muted pings THEN only pings are refused', () => {
    const rows = [row({ action_type: 'mute_pings', expires_at: '2026-12-21T18:00:00Z' })];
    expect(restrictionFrom(rows, THEM, 'ping', NOW)).toBe('muted');
    expect(restrictionFrom(rows, THEM, 'message', NOW)).toBeNull();
  });

  it('GIVEN a contact block toward one player THEN only that player is protected', () => {
    const rows = [row({ action_type: 'contact_block', other_player_id: THEM })];
    expect(restrictionFrom(rows, THEM, 'friend_request', NOW)).toBe('contact_blocked');
    expect(restrictionFrom(rows, OTHER, 'friend_request', NOW)).toBeNull();
  });

  it('GIVEN a warning only THEN nothing is restricted', () => {
    expect(restrictionFrom([row({ action_type: 'warn' })], THEM, 'ping', NOW)).toBeNull();
  });
});

describe('socialRestriction', () => {
  function db(result: { data: unknown; error: unknown }) {
    const ops: unknown[][] = [];
    const chain: Record<string, unknown> = {};
    for (const m of ['select', 'eq', 'in']) chain[m] = (...a: unknown[]) => (ops.push([m, ...a]), chain);
    chain.then = (ok: (r: unknown) => unknown) => Promise.resolve(result).then(ok);
    return { client: { from: () => chain } as never, ops };
  }

  it('reads only the sender’s active actions', async () => {
    const d = db({ data: [row({ action_type: 'suspend' })], error: null });
    await expect(socialRestriction(d.client, ME, THEM, 'ping', NOW)).resolves.toEqual({ restriction: 'suspended', error: false });
    expect(d.ops).toContainEqual(['eq', 'target_player_id', ME]);
    expect(d.ops).toContainEqual(['eq', 'is_active', true]);
  });

  it('reports a lookup error instead of guessing', async () => {
    const d = db({ data: null, error: { message: 'boom' } });
    await expect(socialRestriction(d.client, ME, THEM, 'ping', NOW)).resolves.toEqual({ restriction: null, error: true });
  });
});
