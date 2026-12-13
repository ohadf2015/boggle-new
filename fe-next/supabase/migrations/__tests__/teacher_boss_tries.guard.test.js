const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..');
const file = fs.readdirSync(dir).find((f) => f.endsWith('_teacher_boss_tries.sql'));
const sql = file ? fs.readFileSync(path.join(dir, file), 'utf8') : '';
const BOSSES = ['lexiconDragon', 'msGrammar', 'spellingBee', 'professorThesaurus', 'captainMetaphor', 'baronBuildaword', 'puzzleMaster', 'reflectionKing', 'cosmicWordsmith', 'linguistSage'];

describe('teacher_boss_tries migration', () => {
  it('Given the migration, then one free try is stored per teacher and boss', () => {
    expect(file).toBeTruthy();
    expect(sql).toMatch(/CREATE TABLE IF NOT EXISTS public\.teacher_boss_tries/);
    expect(sql).toMatch(/PRIMARY KEY \(teacher_id, boss_id\)/);
    expect(sql).toMatch(/teacher_id\s+uuid\s+NOT NULL REFERENCES auth\.users\(id\) ON DELETE CASCADE/);
  });

  it('Given the boss CHECK, then every classroom boss id is accepted', () => {
    BOSSES.forEach((id) => expect(sql).toContain(`'${id}'`));
  });

  it('Given RLS, then a teacher reads only her own rows and only the service role writes', () => {
    expect(sql).toMatch(/ALTER TABLE public\.teacher_boss_tries ENABLE ROW LEVEL SECURITY/);
    expect(sql).toMatch(/REVOKE ALL ON public\.teacher_boss_tries FROM PUBLIC, anon, authenticated/);
    expect(sql).toMatch(/GRANT SELECT ON public\.teacher_boss_tries TO authenticated/);
    expect(sql).toMatch(/CREATE POLICY teacher_boss_tries_select_own ON public\.teacher_boss_tries\s+FOR SELECT TO authenticated USING \(\(select auth\.uid\(\)\) = teacher_id\)/);
    expect(sql).not.toMatch(/FOR (INSERT|UPDATE|DELETE|ALL)/i);
    expect(sql).not.toMatch(/supabase_realtime/i);
  });
});
