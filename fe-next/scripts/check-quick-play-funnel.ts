#!/usr/bin/env tsx
/**
 * Read-only PostHog verification of the quick-play funnel (P1: posthog key
 * invalid blocked analytics verification).
 *
 *   POSTHOG_PERSONAL_API_KEY=phx_... npx tsx scripts/check-quick-play-funnel.ts [days]
 *
 * Prints the funnel counts, bail-by-step, the vanish step, and the comparison
 * against the 2026-12-06 baseline (3 mode_selected vs 31 bail). Exits 2 when
 * PostHog rejects the key — a dead key is a failed run, never "zero events".
 */
import {
  fetchQuickPlayFunnel,
  PostHogQueryError,
  QUICK_PLAY_BAIL_STEPS,
  QUICK_PLAY_GAP_CLOSED_THRESHOLD,
} from '../lib/analytics/quickPlayFunnel';

function pct(x: number): string {
  return `${(x * 100).toFixed(1)}%`;
}

async function main(): Promise<number> {
  const daysArg = Number(process.argv[2]);
  const report = await fetchQuickPlayFunnel(process.env.POSTHOG_PERSONAL_API_KEY, {
    days: Number.isFinite(daysArg) && daysArg > 0 ? daysArg : 7,
  });

  console.log(`Quick-play funnel, last ${report.days}d (host ${report.host})`);
  const steps: Array<[string, number]> = [
    ['growth:mode_selected', report.funnel.modeSelected],
    ['growth:board_fetch_started', report.funnel.boardFetchStarted],
    ['growth:round_started', report.funnel.roundStarted],
    ['growth:round_completed', report.funnel.roundCompleted],
  ];
  let prev: number | null = null;
  for (const [name, n] of steps) {
    const drop = prev !== null && prev > 0 ? ` (-${pct((prev - n) / prev)} from previous)` : '';
    console.log(`  ${name}: ${n}${drop}`);
    prev = n;
  }

  console.log(`quick_play_bail total: ${report.bailTotal}`);
  for (const step of QUICK_PLAY_BAIL_STEPS) {
    console.log(`  ${step}: ${report.bailByStep[step]}`);
  }
  console.log(`bail step (where users vanish): ${report.bailStep ?? 'none'}`);

  const baselineRate =
    report.baseline.bail > 0
      ? Math.max(0, report.baseline.bail - report.baseline.modeSelected) / report.baseline.bail
      : 0;
  console.log(
    `untracked bail rate: ${pct(report.untrackedBailRate)} ` +
      `(baseline 2026-12-06: ${pct(baselineRate)}; target < ${pct(QUICK_PLAY_GAP_CLOSED_THRESHOLD)})`,
  );
  console.log(`gap closed: ${report.gapClosed ? 'YES' : 'NO'}`);
  if (report.roundCompletedExceedsRoundStarted) {
    console.log('WARNING: round_completed exceeds round_started — double-count suspect');
  }
  return report.gapClosed ? 0 : 1;
}

main()
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error: unknown) => {
    if (error instanceof PostHogQueryError) {
      console.error(`Cannot verify quick-play funnel: ${error.message}`);
      process.exitCode = 2;
      return;
    }
    console.error(error);
    process.exitCode = 2;
  });
