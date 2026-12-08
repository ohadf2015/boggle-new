const fs = require('fs');
const path = require('path');

const sql = fs.readFileSync(path.join(__dirname, '../20261208130000_pro_caps_match_app_rule.sql'), 'utf8');
const proGrant = fs.readFileSync(path.join(__dirname, '../../../lib/education/proGrant.ts'), 'utf8');

const days = (name) => {
  const m = proGrant.match(new RegExp(`export const ${name} = (?:(\\d+) \\* )?DAY_MS;`));
  if (!m) throw new Error(`${name} is no longer a whole number of days; update this guard`);
  return Number(m[1] ?? 1);
};

describe('caps function follows the app Pro rule', () => {
  it('uses the same trial and past_due grace as lib/education/proGrant.ts', () => {
    expect(sql).toContain(`s.current_period_end + interval '${days('TRIAL_END_GRACE_MS')} day'`);
    expect(sql).toContain(`interval '${days('PAST_DUE_GRACE_MS')} days'`);
    expect(sql).toMatch(/s\.status = 'past_due'/);
  });

  it('keeps the function server-only and pinned to public', () => {
    expect(sql).toMatch(/SECURITY DEFINER/);
    expect(sql).toMatch(/SET search_path = public/);
    expect(sql).toMatch(/REVOKE ALL ON FUNCTION public\.teacher_has_pro_for_caps\(uuid\) FROM PUBLIC, anon, authenticated;/);
    expect(sql).toMatch(/GRANT EXECUTE ON FUNCTION public\.teacher_has_pro_for_caps\(uuid\) TO service_role;/);
  });

  it('drops an older provider event in the database, not in a read-then-write', () => {
    expect(sql).toMatch(/BEFORE UPDATE ON public\.subscriptions/);
    expect(sql).toMatch(/NEW\.provider_event_at < OLD\.provider_event_at/);
    expect(sql).toMatch(/RETURN NULL;/);
  });
});
