const REGIONS: Record<string, { region: string; currency: string }> = {
  en: { region: 'us', currency: 'USD' },
  he: { region: 'il', currency: 'ILS' },
  es: { region: 'es', currency: 'EUR' },
  ru: { region: 'ru', currency: 'RUB' },
  fr: { region: 'fr', currency: 'EUR' },
  de: { region: 'de', currency: 'EUR' },
  it: { region: 'it', currency: 'EUR' },
};

export const SUPPLY_TOPICS = [
  { id: 'whiteboards', query: 'kids dry wipe whiteboard' },
  { id: 'timer', query: 'classroom visual timer' },
  { id: 'stickers', query: 'teacher reward stickers' },
  { id: 'letters', query: 'magnetic letters numbers fridge' },
] as const;

export type SupplyTopicId = (typeof SUPPLY_TOPICS)[number]['id'];

export interface ShopliProduct {
  price?: number;
  currency?: string;
  rating?: number | null;
  totalOrders?: number | null;
  imageUrl?: string;
  url?: string;
}

export interface SupplyCard {
  topic: SupplyTopicId;
  price: number;
  currency: string;
  rating: number;
  orders: number;
  imageUrl: string;
  href: string;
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

export function lexiHref(productUrl: string): string {
  const u = new URL(productUrl);
  u.searchParams.set('utm_source', 'lexiclash');
  u.searchParams.set('utm_medium', 'teacher_home');
  u.searchParams.set('utm_campaign', 'supplies');
  return u.toString();
}

/** Most-ordered well-rated product priced in the region's own currency; null when none qualifies. */
export function pickSupply(topic: SupplyTopicId, products: unknown, currency: string): SupplyCard | null {
  if (!Array.isArray(products)) return null;
  let best: SupplyCard | null = null;
  for (const p of products as ShopliProduct[]) {
    const rating = Number(p?.rating ?? 0);
    const price = Number(p?.price ?? 0);
    const orders = Number(p?.totalOrders ?? 0);
    if (!(rating >= 90 && price > 0 && p.currency === currency)) continue;
    if (!isHttps(p.url, /^www\.tryshopli\.com$/) || !isHttps(p.imageUrl, /./)) continue;
    if (best && orders <= best.orders) continue;
    best = { topic, price, currency, rating, orders, imageUrl: p.imageUrl, href: lexiHref(p.url) };
  }
  return best;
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
