/**
 * Education pages whose text in some languages is mostly the elementary
 * English-games page again (63-77% shared five-word phrases, measured live
 * 2027-01-01). Those copies stay live but out of the index and sitemap.
 * Rewriting one with its own text? Remove its locale here.
 */
const NEAR_DUPLICATES: Record<string, readonly string[]> = {
  '/education/english-games-middle-school': ['he', 'sv', 'ru'],
  '/education/english-vocabulary-topics': ['he', 'sv', 'ru'],
};

export function isNearDuplicate(path: string, locale: string): boolean {
  return NEAR_DUPLICATES[path]?.includes(locale) ?? false;
}

export function isNearDuplicateUrl(url: string): boolean {
  const [, locale, ...rest] = new URL(url).pathname.split('/');
  return isNearDuplicate(`/${rest.join('/')}`, locale);
}
