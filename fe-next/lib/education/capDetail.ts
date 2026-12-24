/** Reads the {currentCount, limit, cardRequired} detail the free-tier cap triggers attach to their error. */
export function parseCapDetail(details: unknown): { currentCount?: number; limit?: number; cardRequired?: boolean } {
  if (typeof details !== 'string') return {};
  try {
    const parsed = JSON.parse(details) as { currentCount?: unknown; limit?: unknown; cardRequired?: unknown };
    return {
      ...(typeof parsed.currentCount === 'number' ? { currentCount: parsed.currentCount } : {}),
      ...(typeof parsed.limit === 'number' ? { limit: parsed.limit } : {}),
      ...(parsed.cardRequired === true ? { cardRequired: true } : {}),
    };
  } catch {
    return {};
  }
}
