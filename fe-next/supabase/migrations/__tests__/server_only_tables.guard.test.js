const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..');
const FILE = '20270101090000_server_only_tables.sql';
const TABLES = ['email_subscribers', 'player_wrong_words'];

const withoutComments = (sql) => sql.replace(/\/\*[\s\S]*?\*\//g, '').replace(/--.*$/gm, '');

/** Statements that give a client role access to one of the tables. */
function opens(sql, table) {
  return withoutComments(sql).split(';').filter((statement) => {
    const named = new RegExp(`\\b${table}\\b`, 'i').test(statement);
    const everyTable = /\bon\s+all\s+tables\s+in\s+schema\s+"?public\b/i.test(statement);
    const grants = /\bgrant\b[\s\S]*\bto\b[\s\S]*\b(anon|authenticated|public)\b/i.test(statement);
    const policy = /\b(create|alter)\s+policy\b/i.test(statement);
    const rlsOff = /\bdisable\s+row\s+level\s+security\b/i.test(statement);
    return (grants && (named || everyTable)) || (named && (policy || rlsOff));
  });
}

describe('server only tables', () => {
  const sql = fs.readFileSync(path.join(dir, FILE), 'utf8');
  const later = fs.readdirSync(dir).filter((f) => f.endsWith('.sql') && f > FILE);

  it.each(TABLES)('%s is set up for the server alone', (table) => {
    expect(sql).toContain(`'${table}'`);
    expect(sql).toMatch(/DROP POLICY %I/);
    expect(sql).toMatch(/REVOKE ALL ON public\.%I FROM PUBLIC, anon, authenticated/);
  });

  it.each(TABLES)('no later migration gives a client role access to %s', (table) => {
    const found = later.filter((f) => opens(fs.readFileSync(path.join(dir, f), 'utf8'), table).length > 0);
    expect(found).toEqual([]);
  });

  it.each([
    'GRANT SELECT ON public.email_subscribers TO anon',
    'GRANT SELECT ON ALL TABLES IN SCHEMA public TO authenticated',
    'CREATE POLICY p ON "public"."email_subscribers" FOR SELECT USING (true)',
    'ALTER TABLE email_subscribers DISABLE ROW LEVEL SECURITY',
  ])('notices: %s', (statement) => {
    expect(opens(statement, 'email_subscribers')).toHaveLength(1);
  });

  it('accepts server grants', () => {
    expect(opens('GRANT ALL ON public.email_subscribers TO service_role', 'email_subscribers')).toEqual([]);
  });
});
