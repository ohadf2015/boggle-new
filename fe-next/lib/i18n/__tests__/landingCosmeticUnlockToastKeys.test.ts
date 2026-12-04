import { describe, it, expect } from 'vitest';
import { en } from '@/translations/en';
import { he } from '@/translations/he';
import { sv } from '@/translations/sv';
import { ja } from '@/translations/ja';
import { es } from '@/translations/es';
import { ru } from '@/translations/ru';
import { COSMETICS } from '@/lib/cosmetics';
import { RARITY_TOKENS } from '@/lib/avatar/rarity';
import { pickLandingMessages } from '../pickLandingMessages';
import { LANDING_NAMESPACES, LANDING_EXTRA_KEYS } from '../landingNamespaces';

// A visitor on /en tapped the cosmetic-unlock toast while it read
// "cosmetics.unlockedLabel" + "Epic" + "cosmetics.items...". The unlock notifier
// runs on the home page, which boots on the landing subset, and the toast keeps
// the `t` it was fired with, so every key it paints must resolve in that subset.
const resolve = (root: Record<string, unknown>, path: string): unknown =>
  path.split('.').reduce<unknown>(
    (o, p) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[p] : undefined),
    root,
  );

const toastKeys = [
  'cosmetics.unlockedLabel',
  'cosmetics.equipCta',
  ...Object.values(RARITY_TOKENS).map((r) => r.labelKey),
  ...COSMETICS.map((c) => c.name),
];

const catalogues = { en, he, sv, ja, es, ru } as Record<string, Record<string, unknown>>;

describe('landing subset covers the cosmetic unlock toast', () => {
  it.each(Object.keys(catalogues))('Given the %s landing subset, When the toast renders, Then every key resolves', (lang) => {
    const full = catalogues[lang];
    const subset = pickLandingMessages(full, LANDING_NAMESPACES, LANDING_EXTRA_KEYS);
    const missing = toastKeys.filter(
      (key) => typeof resolve(full, key) === 'string' && typeof resolve(subset, key) !== 'string',
    );
    expect(missing).toEqual([]);
  });
});
