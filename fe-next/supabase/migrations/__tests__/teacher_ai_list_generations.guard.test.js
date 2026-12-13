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
    expect(sql).toMatch(/word_count\s+integer\s+CHECK \(word_count IS NULL OR word_count > 0\)/);
    expect(sql).toMatch(/ON public\.teacher_ai_list_generations \(teacher_id, created_at\)/);
  });
});

describe('reserve_ai_list_generation', () => {
  const code = sql.replace(/--.*$/gm, '');
  const fn = (code.match(/CREATE OR REPLACE FUNCTION public\.reserve_ai_list_generation[\s\S]*?\$\$;/i) ?? [''])[0];
  const sig = 'public\\.reserve_ai_list_generation\\(uuid, text, integer, integer\\)';

  it('Given a generation row, then it is pending or done and only done rows carry a word count', () => {
    expect(code).toMatch(/status\s+text\s+NOT NULL DEFAULT 'pending' CHECK \(status IN \('pending', 'done'\)\)/);
  });

  it('Given the function, then it is SECURITY DEFINER with a pinned search_path', () => {
    expect(fn).toMatch(/p_teacher uuid,\s*p_language text,\s*p_limit integer,\s*p_daily_cap integer/);
    expect(fn).toMatch(/SECURITY DEFINER/);
    expect(fn).toMatch(/SET search_path = public/);
  });

  it('Given parallel posts, then one teacher is serialised by an advisory lock before any count', () => {
    expect(fn).toMatch(/pg_advisory_xact_lock\(hashtext\(p_teacher::text\)\)/);
    expect(fn.indexOf('pg_advisory_xact_lock')).toBeLessThan(fn.search(/SELECT count\(\*\)/i));
  });

  it('Given stale pending rows, then rows older than 10 minutes are deleted before counting, and both statuses count', () => {
    expect(fn).toMatch(/DELETE FROM public\.teacher_ai_list_generations[\s\S]*?status = 'pending'[\s\S]*?interval '10 minutes'/);
    expect(fn.indexOf("interval '10 minutes'")).toBeLessThan(fn.search(/SELECT count\(\*\)/i));
    expect(fn).not.toMatch(/status\s*=\s*'done'/);
  });

  it('Given the limits, then a null limit is unlimited, the daily cap always applies, and a pending row is inserted', () => {
    expect(fn).toMatch(/p_limit IS NOT NULL AND v_month >= p_limit/);
    expect(fn).toMatch(/v_today >= p_daily_cap/);
    expect(fn).toMatch(/INSERT INTO public\.teacher_ai_list_generations[\s\S]*?'pending'/);
    expect(fn).toMatch(/date_trunc\('month', now\(\) AT TIME ZONE 'UTC'\)/);
    expect(fn).toMatch(/date_trunc\('day', now\(\) AT TIME ZONE 'UTC'\)/);
  });

  it('Given the grants, then execute is revoked from public, anon and authenticated and given to service_role only', () => {
    expect(code).toMatch(new RegExp(`REVOKE EXECUTE ON FUNCTION ${sig} FROM PUBLIC, anon, authenticated;`, 'i'));
    expect(code).toMatch(new RegExp(`GRANT EXECUTE ON FUNCTION ${sig} TO service_role;`, 'i'));
    expect(code).not.toMatch(/GRANT EXECUTE[^;]*(anon|authenticated)/i);
  });
});
