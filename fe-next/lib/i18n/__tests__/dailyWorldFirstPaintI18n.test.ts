import { describe, it, expect } from 'vitest';
import { pickLandingMessages } from '@/lib/i18n/pickLandingMessages';
import { LANDING_NAMESPACES, LANDING_EXTRA_KEYS } from '@/lib/i18n/landingNamespaces';
import { DAILY_MODES } from '@/lib/dailyModes';
import { en } from '@/translations/en';

// The home → /daily navigation paints the island world before the full catalogue
// arrives; a mode name outside the slim set showed as a raw key on the island.
describe('island world copy is in the slim catalogue', () => {
  const subset = pickLandingMessages(en as Record<string, unknown>, LANDING_NAMESPACES, LANDING_EXTRA_KEYS);
  const keys = [
    ...Object.values(DAILY_MODES).flatMap((m) => [m.titleKey, m.descKey]),
    'daily.world.play', 'daily.world.retry', 'daily.world.nextChest', 'daily.world.allClear',
    'daily.todayChest.title', 'daily.hub.bonusTag', 'daily.hub.progressLabel', 'daily.journeyDone', 'daily.nextQuestsIn',
  ];
  it.each(keys)('%s', (key) => {
    expect(typeof key.split('.').reduce<any>((o, p) => o?.[p], subset)).toBe('string');
  });
});
