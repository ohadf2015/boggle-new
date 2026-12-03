const fs = require('fs');
const path = require('path');

const sql = fs.readFileSync(
  path.join(__dirname, '..', '20261203120000_drop_dead_teacher_assignment_tables.sql'),
  'utf8',
);

describe('20261203120000_drop_dead_teacher_assignment_tables', () => {
  it('builds the backup only inside a guard, so a rerun after the drop does not fail', () => {
    const guard = sql.indexOf("to_regclass('public.teacher_assignments') IS NOT NULL");
    const select = sql.indexOf('FROM public.teacher_assignments t');
    expect(guard).toBeGreaterThan(-1);
    expect(select).toBeGreaterThan(guard);
    expect(sql).toMatch(/EXECUTE \$sql\$[\s\S]*FROM public\.teacher_assignments t[\s\S]*FROM public\.assignment_completions t[\s\S]*\$sql\$;/);
  });

  it('locks the backup away from app roles', () => {
    expect(sql).toMatch(/ALTER TABLE public\.teacher_assignment_drop_backup_20261203 ENABLE ROW LEVEL SECURITY;/);
    expect(sql).toMatch(/REVOKE ALL ON public\.teacher_assignment_drop_backup_20261203 FROM anon, authenticated;/);
  });

  it('drops the dead tables with IF EXISTS, the FK holder before its parent', () => {
    expect(sql).toContain('DROP TABLE IF EXISTS public.assignment_completions;');
    expect(sql).toContain('DROP TABLE IF EXISTS public.teacher_assignments;');
    expect(sql).toContain('DROP FUNCTION IF EXISTS public.update_teacher_assignment_updated_at();');
    expect(sql.indexOf('DROP TABLE IF EXISTS public.assignment_completions;'))
      .toBeLessThan(sql.indexOf('DROP TABLE IF EXISTS public.teacher_assignments;'));
  });

  it('never touches the live assignment store or its progress rows', () => {
    expect(sql).not.toMatch(/(DROP|ALTER|DELETE FROM|UPDATE)\s+(TABLE\s+)?public\.(lesson_assignments|student_lesson_progress|classrooms|classroom_memberships|vocabulary_lessons)\b/i);
  });
});
