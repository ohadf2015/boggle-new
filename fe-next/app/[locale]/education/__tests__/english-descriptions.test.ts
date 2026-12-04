import { buildEducationLandingMetadata } from '@/lib/seo/educationLanding';
import { getEnglishGamesElementaryLanding } from '../english-games-elementary/landing';
import { getEnglishGamesMiddleSchoolLanding } from '../english-games-middle-school/landing';
import { getEnglishVocabularyTopicsLanding } from '../english-vocabulary-topics/landing';

it.each(['en', 'he', 'sv', 'ja', 'es', 'ru'])('%s: sibling English pages have their own meta description', (locale) => {
  const all = [getEnglishGamesElementaryLanding, getEnglishGamesMiddleSchoolLanding, getEnglishVocabularyTopicsLanding]
    .map((get) => buildEducationLandingMetadata({ locale, path: '/education', content: get(locale) }).description);
  expect(new Set(all).size).toBe(all.length);
});
