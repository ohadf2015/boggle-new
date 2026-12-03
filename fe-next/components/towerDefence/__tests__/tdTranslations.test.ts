import { describe, it, expect } from 'vitest';
import { en } from '@/translations/en';
import { he } from '@/translations/he';
import { es } from '@/translations/es';
import { ja } from '@/translations/ja';
import { ru } from '@/translations/ru';
import { sv } from '@/translations/sv';
import { BOONS, BOSSES, BUILDABLE } from '@/shared/td/config';
import { TIERS } from '@/shared/td/score';
import { TIPS } from '../tdTips';
import type { ComboId, MapEvent } from '@/shared/td/types';

type Tree = { [k: string]: string | Tree };
const leaves = (t: Tree, prefix = ''): string[] =>
  Object.entries(t).flatMap(([k, v]) => (typeof v === 'string' ? [`${prefix}${k}`] : leaves(v, `${prefix}${k}.`)));
const at = (t: Tree, path: string) => path.split('.').reduce<string | Tree | undefined>((n, k) => (n && typeof n === 'object' ? n[k] : undefined), t);
const block = (lang: unknown) => (lang as { wordSiegeTd: Tree }).wordSiegeTd;

const COMBOS: ComboId[] = ['iceArrows', 'runedArrows', 'spotter', 'shatter', 'firestorm', 'storm', 'drill', 'rally'];
const EVENTS: MapEvent[] = ['fog', 'bounty', 'rush'];

describe('Word Siege translations', () => {
  it('Given every game kind, then English names each one', () => {
    const t = block(en);
    const needed = [
      ...BUILDABLE.flatMap((k) => [`towers.${k}.name`, `branches.${k}.0.name`, `branches.${k}.1.blurb`]),
      ...BOSSES.map((k) => `enemies.${k}`),
      ...COMBOS.map((c) => `combos.${c}.name`),
      ...BOONS.map((b) => `boons.${b}.blurb`),
      ...EVENTS.map((e) => `events.${e}`),
      ...TIERS.map((x) => `results.tiers.${x.id}`),
      'results.newBestFor',
      ...TIPS.map((x) => `tips.${x}`),
      ...['waves', 'victory', 'lives', 'bosses', 'lesson', 'combos', 'efficiency', 'speed', 'idle'].flatMap((l) => [`results.lines.${l}`, `results.improve.${l}`]),
      ...['tunnel', 'spend', 'upgrade', 'runes', 'barracks', 'combo'].map((x) => `results.tips.${x}`),
      ...['easy', 'normal', 'hard'].flatMap((d) => [`difficulty.${d}`, `difficulty.${d}Blurb`]),
    ];
    for (const key of needed) expect(typeof at(t, key), key).toBe('string');
  });

  it.each([['he', he], ['es', es], ['ja', ja], ['ru', ru], ['sv', sv]])('Given %s, then it has every English key, translated', (_, lang) => {
    const t = block(lang);
    for (const key of leaves(block(en))) {
      const value = at(t, key);
      expect(typeof value, key).toBe('string');
      expect((value as string).length, key).toBeGreaterThan(0);
    }
  });
});
