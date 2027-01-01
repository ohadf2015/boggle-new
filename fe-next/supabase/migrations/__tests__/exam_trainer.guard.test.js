const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..');
const FILE = '20270102090000_exam_trainer.sql';
const withoutComments = (sql) => sql.replace(/--.*$/gm, '');

describe('exam trainer tables', () => {
  const sql = withoutComments(fs.readFileSync(path.join(dir, FILE), 'utf8'));
  const tables = [...sql.matchAll(/CREATE TABLE IF NOT EXISTS public\.(\w+)/g)].map((m) => m[1]);
  const locked = sql.slice(sql.indexOf('FOREACH v_table'));

  it('locks every table it makes', () => {
    expect(tables).toHaveLength(8);
    for (const t of tables) {
      expect(locked).toContain(`'${t}'`);
      expect(sql).toContain(`ALTER TABLE public.${t} ENABLE ROW LEVEL SECURITY;`);
    }
    expect(locked).toMatch(/REVOKE ALL ON public\.%I FROM PUBLIC, anon, authenticated/);
  });

  it('gives no client role a way in, here or later', () => {
    const later = fs.readdirSync(dir).filter((f) => f.endsWith('.sql') && f >= FILE);
    for (const f of later) {
      for (const statement of withoutComments(fs.readFileSync(path.join(dir, f), 'utf8')).split(';')) {
        if (!tables.some((t) => new RegExp(`\\b${t}\\b`).test(statement))) continue;
        expect(statement).not.toMatch(/\bCREATE\s+POLICY\b/i);
        expect(statement).not.toMatch(/\bGRANT\b[\s\S]*\bTO\b[\s\S]*\b(anon|authenticated|public)\b/i);
        expect(statement).not.toMatch(/supabase_realtime/i);
      }
    }
  });

  it('erases a student with their account', () => {
    for (const t of tables.filter((x) => !['exam_items', 'exam_models'].includes(x))) {
      const body = sql.slice(sql.indexOf(`public.${t} (`));
      expect(body.slice(0, body.indexOf(');'))).toMatch(/player_id\s+uuid\s+NOT NULL REFERENCES public\.profiles\(id\) ON DELETE CASCADE/);
    }
  });
});
