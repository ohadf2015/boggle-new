const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..');
const FILE = '20270102100000_xp_functions_server_only.sql';
const FUNCTIONS = ['increment_player_xp', 'award_education_xp', 'increment_profile_xp'];

const withoutComments = (sql) => sql.replace(/\/\*[\s\S]*?\*\//g, '').replace(/--.*$/gm, '');

/** Statements that let a client role run the function, or create it again with the default grant. */
const opens = (sql, name) => withoutComments(sql).split(';').filter((s) =>
  (/\bgrant\b[\s\S]*\bto\b[\s\S]*\b(anon|authenticated|public)\b/i.test(s)
    && (new RegExp(`\\b${name}\\b`, 'i').test(s) || /\bon\s+all\s+(functions|routines)\s+in\s+schema\s+"?public\b/i.test(s)))
  || new RegExp(`\\bdrop\\s+function\\b[\\s\\S]*\\b${name}\\b`, 'i').test(s));

describe('XP functions are for the server', () => {
  const sql = fs.readFileSync(path.join(dir, FILE), 'utf8');
  const later = fs.readdirSync(dir).filter((f) => f.endsWith('.sql') && f > FILE);

  it.each(FUNCTIONS)('%s is taken from every client role and kept for the server', (name) => {
    expect(sql).toContain(`'${name}'`);
    expect(sql).toMatch(/REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon, authenticated/);
    expect(sql).toMatch(/GRANT EXECUTE ON FUNCTION %s TO service_role/);
  });

  it.each(FUNCTIONS)('no later migration gives %s back to a client role', (name) => {
    expect(later.filter((f) => opens(fs.readFileSync(path.join(dir, f), 'utf8'), name).length > 0)).toEqual([]);
  });

  it('notices a grant that would give it back', () => {
    expect(opens('GRANT EXECUTE ON FUNCTION public.increment_player_xp(uuid, integer) TO authenticated;', 'increment_player_xp')).toHaveLength(1);
    expect(opens('GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon;', 'award_education_xp')).toHaveLength(1);
    expect(opens('GRANT EXECUTE ON FUNCTION public.increment_player_xp(uuid, integer) TO service_role;', 'increment_player_xp')).toEqual([]);
  });
});
