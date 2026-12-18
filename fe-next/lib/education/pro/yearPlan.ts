/** Teacher Pro for one year: a single payment that never renews. Stored as a Pro grant tagged with its Polar order. */
export const TEACHER_PRO_YEAR_PRICE_USD = 59;
export const TEACHER_PRO_YEAR_DAYS = 365;

const REASON_PREFIX = 'polar_year:';

export function yearGrantReason(orderId: string): string {
  return `${REASON_PREFIX}${orderId}`;
}

export function isYearGrantReason(reason: string | null | undefined): boolean {
  return typeof reason === 'string' && reason.startsWith(REASON_PREFIX);
}

/** How much less the year costs than twelve monthly payments, as a whole percent. */
export function yearSavingPercent(monthlyUsd: number): number {
  return Math.floor((1 - TEACHER_PRO_YEAR_PRICE_USD / (monthlyUsd * 12)) * 100);
}
