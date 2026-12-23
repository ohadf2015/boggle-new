import { describe, expect, it } from 'vitest';
import { getEnglishGamesAdultsLanding } from '../english-games-adults/landing';
import { getEnglishGamesElementaryLanding } from '../english-games-elementary/landing';
import { getEnglishGamesMiddleSchoolLanding } from '../english-games-middle-school/landing';
import { getEnglishVocabularyTopicsLanding } from '../english-vocabulary-topics/landing';
import { getIrregularVerbsGamesLanding } from '../irregular-verbs-games/landing';

const TARGET: Record<string, string> = {
  '▶': '/education/classroom-game',
  '🔍': '/daily/word-hunt',
  '⚔': '/education/duels',
  '🔤': '/education/spelling-bee-practice',
};

const PAGES = {
  getEnglishGamesAdultsLanding,
  getEnglishGamesElementaryLanding,
  getEnglishGamesMiddleSchoolLanding,
  getEnglishVocabularyTopicsLanding,
  getIrregularVerbsGamesLanding,
};

describe.each(Object.entries(PAGES))('%s', (_name, landing) => {
  it.each(['en', 'he', 'sv', 'ja', 'es', 'ru'])('sends every button where its label says in %s', (locale) => {
    const { hero, footerCta } = landing(locale);
    for (const cta of [hero.primaryCta, hero.secondaryCta, footerCta?.ctas[0]]) {
      expect(cta?.href, cta?.label).toBe(TARGET[[...(cta?.label ?? '')][0]]);
    }
  });
});
