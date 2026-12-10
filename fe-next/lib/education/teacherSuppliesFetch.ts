import logger from '@/utils/logger';
import { SUPPLY_TOPICS, pickSupply, supplyCurrency, type SupplyCard } from './teacherSupplies';

const ENDPOINT = 'https://www.tryshopli.com/api/mcp';
const TIMEOUT_MS = 3000;
const OK_TTL_MS = 24 * 60 * 60 * 1000;
const FAIL_TTL_MS = 10 * 60 * 1000;

const cache = new Map<string, { cards: SupplyCard[]; until: number; pending?: Promise<SupplyCard[]> }>();

async function searchProducts(query: string, region: string): Promise<unknown> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name: 'search_products', arguments: { query, region, limit: 6 } },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`shopli ${res.status}`);
  const body = (await res.json()) as { result?: { structuredContent?: { products?: unknown }; content?: { text?: string }[] } };
  const result = body.result;
  if (result?.structuredContent) return result.structuredContent.products;
  const text = result?.content?.[0]?.text;
  return text ? (JSON.parse(text) as { products?: unknown }).products : undefined;
}

async function load(region: string, currency: string): Promise<SupplyCard[]> {
  const settled = await Promise.allSettled(SUPPLY_TOPICS.map((t) => searchProducts(t.query, region)));
  const cards: SupplyCard[] = [];
  settled.forEach((s, i) => {
    if (s.status === 'rejected') {
      logger.warn('[teacher-supplies] search failed', region, SUPPLY_TOPICS[i].id, String(s.reason));
      return;
    }
    const card = pickSupply(SUPPLY_TOPICS[i].id, s.value, currency);
    if (card) cards.push(card);
  });
  return cards;
}

/** Product cards for a Shopli region; [] on any failure. One upstream read per region per day. */
export async function getSupplyCards(region: string, now = Date.now()): Promise<SupplyCard[]> {
  const currency = supplyCurrency(region);
  if (!currency) return [];
  const hit = cache.get(region);
  if (hit && hit.until > now) return hit.cards;
  if (hit?.pending) return hit.pending;
  const pending = load(region, currency)
    .catch(() => [] as SupplyCard[])
    .then((cards) => {
      cache.set(region, { cards, until: Date.now() + (cards.length ? OK_TTL_MS : FAIL_TTL_MS) });
      return cards;
    });
  cache.set(region, { cards: hit?.cards ?? [], until: 0, pending });
  return pending;
}
