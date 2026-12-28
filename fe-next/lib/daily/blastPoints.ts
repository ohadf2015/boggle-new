/**
 * A daily Blast 3D score on the scale the other daily games use, for the
 * combined board and season points. Word Hunt averages about 800 and tops out
 * near 1000; a fair player's run ends around 1,200, so two thirds of it lines up.
 */
export const BLAST_POINTS_MAX = 1000;
export const blastPoints = (score: number): number =>
  Math.max(0, Math.min(BLAST_POINTS_MAX, Math.round(((Number.isFinite(score) ? score : 0) * 2) / 3)));
