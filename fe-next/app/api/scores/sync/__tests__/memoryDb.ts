type Row = Record<string, unknown>;

/** Rows in memory. One statement runs at once, and offline_award_log has its primary key. */
export function createMemoryDb() {
  const tables: Record<string, Row[]> = {};
  const failing = new Set<string>();
  const rowsOf = (name: string) => (tables[name] ??= []);

  const from = (name: string) => {
    const filters: Array<(r: Row) => boolean> = [];
    let op: 'select' | 'insert' | 'update' | 'delete' = 'select';
    let values: Row = {};
    const where = (test: (r: Row) => boolean) => { filters.push(test); return b; };
    const column = (r: Row, c: string) => {
      const [base, key] = c.split('->>');
      return key ? (r[base] as Row | null)?.[key] : r[c];
    };
    const run = () => {
      if (failing.has(`${name}.${op}`)) return { data: null, error: { code: '08006', message: `${name} ${op} is down` } };
      const rows = rowsOf(name);
      if (op === 'insert') {
        if (name === 'offline_award_log' && rows.some((r) => r.submission_id === values.submission_id)) {
          return { data: null, error: { code: '23505', message: 'duplicate key' } };
        }
        rows.push({ awards: null, awarded_at: new Date().toISOString(), created_at: new Date().toISOString(), ...values });
        return { data: null, error: null };
      }
      const hit = rows.filter((r) => filters.every((f) => f(r)));
      if (op === 'update') hit.forEach((r) => Object.assign(r, values));
      if (op === 'delete') tables[name] = rows.filter((r) => !hit.includes(r));
      return { data: hit.map((r) => ({ ...r })), error: null };
    };
    const b: Record<string, unknown> = {
      select: () => b,
      insert: (v: Row) => { op = 'insert'; values = v; return b; },
      update: (v: Row) => { op = 'update'; values = v; return b; },
      delete: () => { op = 'delete'; return b; },
      eq: (c: string, v: unknown) => where((r) => r[c] === v),
      is: (c: string, v: unknown) => where((r) => (r[c] ?? null) === v),
      lt: (c: string, v: string) => where((r) => String(r[c]) < v),
      gte: (c: string, v: string) => where((r) => String(r[c]) >= v),
      filter: (c: string, _op: string, v: unknown) => where((r) => column(r, c) === v),
      limit: () => b,
      maybeSingle: async () => { const { data, error } = run(); return { data: data?.[0] ?? null, error }; },
      then: (ok: (v: unknown) => unknown, no?: (e: unknown) => unknown) => Promise.resolve().then(run).then(ok, no),
    };
    return b;
  };

  return {
    client: { from },
    rows: rowsOf,
    fail: (name: string, op: string) => { failing.add(`${name}.${op}`); },
    recover: () => failing.clear(),
    reset: () => { failing.clear(); for (const name of Object.keys(tables)) delete tables[name]; },
  };
}
