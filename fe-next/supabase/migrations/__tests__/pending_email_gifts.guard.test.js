/**
 * A gift for a player who has no account yet waits on their email and lands in
 * their gift box once that email is confirmed. Migrations auto-apply on merge.
 */
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', '20261213170000_pending_email_gifts.sql');
const sql = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
const code = sql.replace(/--.*$/gm, '');

describe('20261213170000_pending_email_gifts', () => {
  it('exists', () => expect(sql).not.toBe(''));

  it('creates the table re-runnably, server-only and out of realtime', () => {
    expect(code).toMatch(/CREATE TABLE IF NOT EXISTS public\.pending_email_gifts/);
    expect(code).toMatch(/ALTER TABLE public\.pending_email_gifts ENABLE ROW LEVEL SECURITY/);
    expect(code).toMatch(/REVOKE ALL ON public\.pending_email_gifts FROM PUBLIC, anon, authenticated/);
    expect(code).not.toMatch(/supabase_realtime/);
    expect(code).not.toMatch(/CREATE POLICY/);
  });

  it('keeps the same bounds and templates as admin_gift_messages', () => {
    expect(code).toMatch(/xp_amount\s+integer NOT NULL DEFAULT 0 CHECK \(xp_amount BETWEEN 0 AND 10000\)/);
    expect(code).toMatch(/coin_amount\s+integer NOT NULL DEFAULT 0 CHECK \(coin_amount BETWEEN 0 AND 10000\)/);
    expect(code).toMatch(/template_type IN \('top_player', 'feedback_request', 'thank_you', 'custom'\)/);
  });

  it('delivers only to a confirmed email, so signing up with someone else\'s address gets nothing', () => {
    expect(code).toMatch(/NEW\.email_confirmed_at IS NULL/);
    expect(code).toMatch(/AFTER INSERT OR UPDATE OF email, email_confirmed_at ON auth\.users/);
  });

  it('never blocks a signup: errors become warnings', () => {
    expect(code).toMatch(/EXCEPTION WHEN OTHERS THEN\s+RAISE WARNING/);
  });

  it('runs after the profile is created and is not callable over rpc', () => {
    expect(code).toMatch(/CREATE TRIGGER zz_deliver_pending_email_gifts/);
    expect(code).toMatch(/DROP TRIGGER IF EXISTS zz_deliver_pending_email_gifts ON auth\.users/);
    expect(code).toMatch(/REVOKE EXECUTE ON FUNCTION public\.deliver_pending_email_gifts\(\) FROM PUBLIC, anon, authenticated/);
  });

  it('grants an avatar part once, without duplicating one the player owns', () => {
    expect(code).toMatch(/NOT \(COALESCE\(premium_avatar_parts, '\[\]'::jsonb\) \? g\.avatar_part\)/);
  });
});
