const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..');
const file = fs.readdirSync(dir).find((f) => f.endsWith('_teacher_ai_list_generations.sql'));
const sql = file ? fs.readFileSync(path.join(dir, file), 'utf8') : '';

describe('teacher AI list generations migration', () => {
  it('Given the usage table, then teachers only read their own rows and only the service role writes', () => {
    expect(file).toBeTruthy();
    expect(sql).toMatch(/ALTER TABLE public\.teacher_ai_list_generations ENABLE ROW LEVEL SECURITY/);
    expect(sql).toMatch(/REVOKE ALL ON public\.teacher_ai_list_generations FROM PUBLIC, anon, authenticated/);
    expect(sql).toMatch(/GRANT ALL ON public\.teacher_ai_list_generations TO service_role/);
    expect(sql).toMatch(/FOR SELECT TO authenticated USING \(\(select auth\.uid\(\)\) = teacher_id\)/);
    expect(sql).not.toMatch(/CREATE POLICY[^;]*FOR (INSERT|UPDATE|DELETE|ALL)/i);
    expect(sql).not.toMatch(/supabase_realtime/i);
  });

  it('Given the columns, then language is one of the six game languages and the monthly count is indexed', () => {
    expect(sql).toMatch(/language\s+text\s+NOT NULL CHECK \(language IN \('en', 'he', 'sv', 'ja', 'es', 'ru'\)\)/);
    expect(sql).toMatch(/word_count\s+integer\s+NOT NULL CHECK \(word_count > 0\)/);
    expect(sql).toMatch(/ON public\.teacher_ai_list_generations \(teacher_id, created_at\)/);
  });
});
