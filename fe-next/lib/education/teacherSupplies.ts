const REGIONS: Record<string, { region: string; currency: string }> = {
  en: { region: 'us', currency: 'USD' },
  he: { region: 'il', currency: 'ILS' },
  es: { region: 'es', currency: 'EUR' },
  ru: { region: 'ru', currency: 'RUB' },
  fr: { region: 'fr', currency: 'EUR' },
  de: { region: 'de', currency: 'EUR' },
  it: { region: 'it', currency: 'EUR' },
};

/** Shopli picks one product per topic on every view and learns which ones teachers click and buy. */
export const SHOPLI_SLOT_PICKS = 'https://www.tryshopli.com/api/slots/picks?slot=lexiclash_teacher';

export const SUPPLY_TOPICS = ['whiteboards', 'timer', 'stickers', 'letters'] as const;

export type SupplyTopicId = (typeof SUPPLY_TOPICS)[number];

/** A card as Shopli's slot sends it; validated before it reaches a teacher. */
export interface ShopliSlotCard {
  topic?: unknown;
  productId?: unknown;
  price?: unknown;
  currency?: unknown;
  rating?: unknown;
  orders?: unknown;
  imageUrl?: unknown;
  href?: unknown;
  seen?: unknown;
}

export interface SupplyCard {
  topic: SupplyTopicId;
  productId: string;
  price: number;
  currency: string;
  rating: number;
  orders: number;
  imageUrl: string;
  /** Shopli's click counter, which opens the product page. */
  href: string;
  /** Shopli's 1x1 view counter. */
  seen: string;
}

export function supplyRegion(locale: string): string | null {
  return REGIONS[locale]?.region ?? null;
}

export function supplyCurrency(region: string): string | null {
  return Object.values(REGIONS).find((r) => r.region === region)?.currency ?? null;
}

function isHttps(value: unknown, host: RegExp): value is string {
  if (typeof value !== 'string') return false;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && host.test(u.hostname);
  } catch {
    return false;
  }
}

/** Only Shopli's own slot counters: they are what teach Shopli which card to show. */
export function isShopliSlotUrl(value: unknown, path: '/api/slots/go' | '/api/slots/seen'): value is string {
  if (!isHttps(value, /^www\.tryshopli\.com$/)) return false;
  return new URL(value).pathname === path;
}

/** A Shopli slot card rated 90+ and priced in the region's own currency; null for anything else. */
export function toSupplyCard(raw: ShopliSlotCard, currency: string): SupplyCard | null {
  const topic = SUPPLY_TOPICS.find((t) => t === raw?.topic);
  const price = Number(raw?.price ?? 0);
  const rating = Number(raw?.rating ?? 0);
  const orders = Number(raw?.orders ?? 0);
  if (!topic || !(price > 0 && rating >= 90) || raw.currency !== currency) return null;
  if (typeof raw.productId !== 'string' || !/^\d{6,20}$/.test(raw.productId)) return null;
  if (!isShopliSlotUrl(raw.href, '/api/slots/go') || !isShopliSlotUrl(raw.seen, '/api/slots/seen') || !isHttps(raw.imageUrl, /./)) return null;
  return { topic, productId: raw.productId, price, currency, rating, orders: Number.isFinite(orders) ? orders : 0, imageUrl: raw.imageUrl, href: raw.href, seen: raw.seen };
}

/** 5,234 → 5,200; 348 → 300; 47 → 40. Rounded down so the claim never overstates. */
export function friendlyOrders(n: number): number {
  if (n < 10) return 0;
  const step = n >= 100 ? 100 : 10;
  return Math.floor(n / step) * step;
}

export function ratingStars(rating: number): string {
  return (Math.round((rating / 20) * 10) / 10).toFixed(1);
}
