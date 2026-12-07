/**
 * A teacher who hits the student cap and makes a new class instead of
 * starting a trial. The impression is the durable server paywall row
 * (placement student_cap_*), not a client event that consent can drop.
 */
export const AT_CAP_WORKAROUND_MS = 24 * 60 * 60 * 1000;

export function classCreatedWhileAtStudentCap(
  impressions: readonly { at: string; placement?: string | null }[],
  createdAtMs: number,
): boolean {
  return impressions.some((row) => {
    const placement = row.placement ?? '';
    if (!placement.startsWith('student_cap')) return false;
    const at = Date.parse(row.at);
    if (!Number.isFinite(at)) return false;
    const delta = createdAtMs - at;
    return delta >= 0 && delta <= AT_CAP_WORKAROUND_MS;
  });
}
