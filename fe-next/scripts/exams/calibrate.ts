#!/usr/bin/env tsx
/**
 * Re-fits the prediction to reported official scores.
 *
 *   npx tsx scripts/exams/calibrate.ts <new version>           show the new line, write nothing
 *   npx tsx scripts/exams/calibrate.ts <new version> --apply   make it the model for new exams
 *
 * Reads only scores outside the locked-away part, so the accuracy page stays an
 * honest test. Predictions already made are never changed.
 */
import { config } from 'dotenv';
import { pairUp } from '@/lib/exams/accuracy';
import { recalibrate, type CalibrationPair } from '@/lib/exams/calibrate';
import { START_BASELINE_LINK, START_LINK } from '@/lib/exams/predict';
import { EXAM, supabaseExamStore } from '@/lib/exams/server/store';
import { createAdminClient } from '@/utils/supabase/admin';

config({ path: '.env.local', quiet: true });

async function main() {
  const [version, flag] = process.argv.slice(2);
  if (!version || version.startsWith('--')) throw new Error('usage: calibrate.ts <new version> [--apply]');
  const db = createAdminClient();
  if (!db) throw new Error('NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing');
  const store = supabaseExamStore(db);
  const predictions = await store.predictions();
  const pairs = pairUp(predictions, await store.tuningScores());
  const raw = new Map(predictions.map((p) => [`${p.playerId}:${p.createdAt}`, p]));
  const row = (p: { playerId: string; createdAt: string }) => raw.get(`${p.playerId}:${p.createdAt}`)!;

  const ours: CalibrationPair[] = pairs.map(({ ours: p, official }) => ({ x: row(p).theta, xSd: row(p).thetaSd, official: official.score, holdout: official.holdout }));
  const plain: CalibrationPair[] = pairs.flatMap(({ plain: p, official }) =>
    (p ? [{ x: row(p).correct / row(p).total, xSd: 0, official: official.score, holdout: official.holdout }] : []));
  const link = recalibrate(START_LINK, ours, `irt-${version}`);
  const baselineLink = recalibrate(START_BASELINE_LINK, plain, `percent-${version}`);
  console.log(JSON.stringify({ link, baselineLink }, null, 2));
  if (pairs.length === 0) return console.log('No scores to tune on. Nothing to do.');
  if (flag !== '--apply') return console.log('Shown only. Add --apply to use it.');

  const { error } = await db.from('exam_models').insert({ version: link.version, exam: EXAM, link, baseline_link: baselineLink, active: true });
  if (error) throw new Error(`save failed: ${error.message}`);
  console.log(`${link.version} is now the model for new exams.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
