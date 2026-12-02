import { describe, it, expect } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { isQuestBetaUser } from '../questBetaAccess';

const db = (single: () => Promise<unknown>) =>
  ({ from: () => ({ select: () => ({ eq: () => ({ single }) }) }) }) as unknown as SupabaseClient;

describe('isQuestBetaUser', () => {
  it('is true only for an admin profile', async () => {
    expect(await isQuestBetaUser(db(async () => ({ data: { is_admin: true }, error: null })), 'u')).toBe(true);
    expect(await isQuestBetaUser(db(async () => ({ data: { is_admin: false }, error: null })), 'u')).toBe(false);
  });

  it('fails closed on no client, no row, a read error or a throw', async () => {
    expect(await isQuestBetaUser(null, 'u')).toBe(false);
    expect(await isQuestBetaUser(db(async () => ({ data: null, error: { code: 'PGRST116' } })), 'u')).toBe(false);
    expect(await isQuestBetaUser(db(async () => ({ data: { is_admin: true }, error: { message: 'x' } })), 'u')).toBe(false);
    expect(await isQuestBetaUser(db(async () => { throw new Error('down'); }), 'u')).toBe(false);
  });
});
