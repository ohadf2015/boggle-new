#!/usr/bin/env tsx
/**
 * Loads the question bank into exam_items. The bank holds the answer keys of a
 * paid product and this repository is public, so the file is never committed.
 *
 *   npx tsx scripts/exams/import-bank.ts <bank.json>           check only, writes nothing
 *   npx tsx scripts/exams/import-bank.ts <bank.json> --apply   write to the database in .env.local
 *
 * Questions missing from the file are switched off, not deleted.
 */
import fs from 'node:fs';
import { config } from 'dotenv';
import { entryProblems } from '@/lib/exams/bank';
import { EXAM } from '@/lib/exams/server/store';
import type { RawEntry } from '@/lib/exams/types';
import { createAdminClient } from '@/utils/supabase/admin';

config({ path: '.env.local', quiet: true });

async function main() {
  const [file, flag] = process.argv.slice(2);
  if (!file) throw new Error('usage: import-bank.ts <bank.json> [--apply]');
  const entries = JSON.parse(fs.readFileSync(file, 'utf8')) as RawEntry[];
  const problems = entries.flatMap(entryProblems);
  const ids = entries.flatMap((e) => (e.t === 'rc' ? [e.id, ...e.qs.map((q) => q.id)] : [e.id]));
  if (new Set(ids).size !== ids.length) problems.push('an id appears twice');
  if (entries.some((e) => e.pool === 'sample')) problems.push('demo questions are public and do not belong in the bank');
  if (problems.length > 0) throw new Error(`${problems.length} problems, nothing written:\n${problems.slice(0, 20).join('\n')}`);

  const questions = entries.reduce((n, e) => n + (e.t === 'rc' ? e.qs.length : 1), 0);
  console.log(`${entries.length} entries, ${questions} questions, no problems.`);
  if (flag !== '--apply') return console.log('Check only. Add --apply to write.');

  const db = createAdminClient();
  if (!db) throw new Error('NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing');
  const importedAt = new Date().toISOString();
  for (let i = 0; i < entries.length; i += 200) {
    const rows = entries.slice(i, i + 200).map((e) => ({ id: e.id, exam: EXAM, payload: e, active: true, imported_at: importedAt }));
    const { error } = await db.from('exam_items').upsert(rows);
    if (error) throw new Error(`write failed after ${i} entries: ${error.message}`);
  }
  const { error } = await db.from('exam_items').update({ active: false }).eq('exam', EXAM).lt('imported_at', importedAt);
  if (error) throw new Error(`switching off old questions failed: ${error.message}`);
  console.log('Written.');
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
