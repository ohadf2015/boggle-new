import logger from '@/utils/logger';
import { SHOPLI_SLOT_PICKS, supplyCurrency, toSupplyCard, type SupplyCard } from './teacherSupplies';

const TIMEOUT_MS = 3000;

/** Product cards for a Shopli region; [] on any failure. Shopli picks fresh cards per call, so nothing is cached. */
export async function getSupplyCards(region: string): Promise<SupplyCard[]> {
  const currency = supplyCurrency(region);
  if (!currency) return [];
  try {
    const res = await fetch(`${SHOPLI_SLOT_PICKS}&region=${region}`, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: 'no-store' });
    if (!res.ok) throw new Error(`shopli ${res.status}`);
    const { cards } = (await res.json()) as { cards?: unknown };
    return Array.isArray(cards) ? cards.flatMap((c) => toSupplyCard(c, currency) ?? []) : [];
  } catch (e) {
    logger.warn('[teacher-supplies] slot failed', region, String(e));
    return [];
  }
}
