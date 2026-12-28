/**
 * Pure formatting helpers for the mobile Home Hub (`components/landing/HomeHub`).
 * Kept side-effect-free + framework-free so they're unit-testable and shared by
 * the top bar, the live pill, the daily streak strip, and the rank XP bar.
 */

/**
 * Compact a live-player count for the "{n} online" pills.
 *   980 → "980" · 1240 → "1.2k" · 12000 → "12k" · 12500 → "12.5k"
 * Defensive: negatives / NaN / Infinity collapse to "0" (a live stat should
 * never paint a garbage string when the source feed hiccups).
 */
export function formatLiveShort(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return '0';
  if (n < 1000) return String(Math.floor(n));
  const k = n / 1000;
  // one decimal, but drop a trailing ".0" so 12000 reads "12k" not "12.0k"
  return `${k.toFixed(1).replace(/\.0$/, '')}k`;
}
