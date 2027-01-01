const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '../../..');
const dir = path.join(__dirname, '..');
const FILE = '20270101091000_guest_session_tables.sql';

const withoutComments = (sql) => sql.replace(/\/\*[\s\S]*?\*\//g, '').replace(/--.*$/gm, '');
const CLIENT_GRANT = /\bgrant\b[\s\S]*\bto\b[\s\S]*\b(anon|authenticated|public)\b/i;

/** Statements that give a client role the guest session table, or whole word_votes rows. */
function opens(sql) {
  return withoutComments(sql).split(';').filter((statement) => {
    const grants = CLIENT_GRANT.test(statement);
    if (/\bon\s+all\s+tables\s+in\s+schema\s+"?public\b/i.test(statement)) return grants;
    if (/\bguest_tokens\b/i.test(statement)) {
      return grants || /\b(create|alter)\s+policy\b|\bdisable\s+row\s+level\b/i.test(statement);
    }
    if (!/\bon\s+(table\s+)?("?public"?\.)?"?word_votes\b/i.test(statement) || !grants) return false;
    return /\bgrant\s+(all|select\s*(,|on\b))/i.test(statement) || /\b(guest_id|game_code)\b/i.test(statement);
  });
}

describe('guest session tables', () => {
  const sql = fs.readFileSync(path.join(dir, FILE), 'utf8');

  it('sets them up for the server alone', () => {
    expect(sql).toContain('REVOKE ALL ON public.guest_tokens FROM PUBLIC, anon, authenticated');
    expect(sql).toContain('REVOKE SELECT ON public.word_votes FROM PUBLIC, anon, authenticated');
    expect(sql).toContain("NOT IN ('guest_id', 'game_code')");
  });

  it('no later migration gives a client role access', () => {
    const later = fs.readdirSync(dir).filter((f) => f.endsWith('.sql') && f > FILE);
    expect(later.filter((f) => opens(fs.readFileSync(path.join(dir, f), 'utf8')).length > 0)).toEqual([]);
  });

  it.each([
    'GRANT SELECT ON public.guest_tokens TO authenticated',
    'CREATE POLICY p ON guest_tokens FOR SELECT USING (true)',
    'GRANT SELECT ON public.word_votes TO anon',
    'GRANT SELECT (word, guest_id) ON public.word_votes TO anon',
    'GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon',
  ])('notices: %s', (statement) => {
    expect(opens(statement)).toHaveLength(1);
  });

  it.each([
    'GRANT SELECT (word, vote_type) ON public.word_votes TO anon',
    'GRANT ALL ON public.guest_tokens TO service_role',
  ])('accepts: %s', (statement) => {
    expect(opens(statement)).toEqual([]);
  });

  it('the browser client does not use the table', () => {
    expect(fs.readFileSync(path.join(root, 'lib/supabase.ts'), 'utf8')).not.toContain('guest_tokens');
  });
});
