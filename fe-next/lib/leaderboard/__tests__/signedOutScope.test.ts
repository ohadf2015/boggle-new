import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { hiddenFromSignedOut, listedWhenSignedOut } from '../signedOutScope';

function fakeDb(tables: Record<string, Record<string, string>[]>, error: unknown = null) {
  const lookups: { table: string; column: string; ids: string[] }[] = [];
  const db = {
    from: (table: string) => ({
      select: () => ({
        in: async (column: string, ids: string[]) => {
          lookups.push({ table, column, ids });
          return { data: (tables[table] ?? []).filter((r) => ids.includes(r[column])), error };
        },
      }),
    }),
  };
  return { db: db as never, lookups };
}

const TABLES = { classroom_memberships: [{ student_id: 'b' }], parental_consents: [{ user_id: 'c' }] };

it('reads the same tables and columns as the database rule', async () => {
  const dir = join(__dirname, '../../../supabase/migrations');
  const rule = readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort()
    .map((f) => readFileSync(join(dir, f), 'utf8'))
    .filter((sql) => /create or replace view public\.public_profiles/i.test(sql))
    .at(-1)!;
  const inSql = [...rule.matchAll(/not exists \(select 1 from (?:public\.)?(\w+) (\w+) where \2\.(\w+) =/gi)].map((m) => `${m[1]}.${m[3]}`);
  const { db, lookups } = fakeDb(TABLES);
  await hiddenFromSignedOut(db, ['a']);
  expect(inSql.length).toBeGreaterThan(0);
  expect(lookups.map((l) => `${l.table}.${l.column}`).sort()).toEqual(inSql.sort());
});

it('keeps the order and the rows without a player id', async () => {
  const rows = [{ id: 'a' }, { id: 'b' }, { id: null }, { id: 'c' }, { id: 'd' }];
  expect(await listedWhenSignedOut(fakeDb(TABLES).db, rows, (r) => r.id)).toEqual([{ id: 'a' }, { id: null }, { id: 'd' }]);
});

it('splits a long list into several lookups', async () => {
  const { db, lookups } = fakeDb({ classroom_memberships: [{ student_id: 'p249' }] });
  const ids = Array.from({ length: 250 }, (_, i) => `p${i}`);
  expect([...(await hiddenFromSignedOut(db, ids))]).toEqual(['p249']);
  expect(Math.max(...lookups.map((l) => l.ids.length))).toBe(100);
});

it('throws when a lookup fails', async () => {
  await expect(hiddenFromSignedOut(fakeDb({}, { message: 'down' }).db, ['a'])).rejects.toThrow();
});
