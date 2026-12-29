/**
 * Sizing for the Classes carousel: the page never scrolls vertically, so a
 * teacher with more classes than fit swipes through them sideways.
 */

/**
 * The media queries the Classes carousel sizes by. They MUST match the carousel's
 * per-view widths (2 from sm, 3 from xl). Three-up waits for xl:
 * the education sidebar is 240px wide from lg, so a 1024px screen leaves a
 * ~720px column and three cards there crushed to ~220px each.
 */
export const CLASS_GRID_QUERIES = {
  sm: '(min-width: 640px)',
  lg: '(min-width: 1280px) and (min-height: 800px)',
  /** A phone turned sideways: one wide card, laid out in two columns. */
  short: '(orientation: landscape) and (max-height: 500px)',
} as const;

/** Classes in view for the viewport: phone 1, tablet 2, desktop row 3, sideways phone 1. */
export function classPageSize(bp: { sm: boolean; lg: boolean; short?: boolean }): number {
  if (bp.short) return 1;
  if (bp.lg) return 3;
  if (bp.sm) return 2;
  return 1;
}

/** Cards in view for this many classes: a lone class on a desktop row gets half the row, not a narrow third. */
export function classesPerView(bp: { sm: boolean; lg: boolean; short?: boolean }, count: number): number {
  return Math.min(classPageSize(bp), Math.max(2, count));
}
