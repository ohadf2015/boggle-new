import { describe, expect, it } from 'vitest';
import { EDUCATION_LOCALES, getForSchoolsContent } from '../content';
import { PRO_COPY_PARAMS as P } from '@/lib/education/proFeatures';
import { TEACHER_PRO_TRIAL_DAYS } from '@/lib/education/pro/trialDays';
import { splitLead } from '@/components/landing/splitLead';

// New teachers have no free plan: a card starts the free days, then Teacher Pro renews monthly.
// A sample class game can be played before the card, so "before adding a card" is fine;
// "no card" is not, anywhere in this copy.
const NO_CARD = /no (credit )?card|без (кредитной )?карты|בלי כרטיס|inget (kredit)?kort|カード(登録)?不要|sin tarjeta/i;
const NEEDS_CARD =
  /card (is )?needed|add a card to start|нужна карта|נדרש כרטיס|kort krävs|カード(の)?登録が必要|se pide tarjeta/i;
const FREE_PLAN = /free plan|бесплатн\S* (план|тариф)|(תוכנית|מסלול) חינמי|gratisplan|無料プラン|plan gratuito/i;
const DAY_BEFORE = /day before|за день до|יום לפני|dagen före|前日|el día antes/i;
const DAYS = new RegExp(`(?<!\\d)${TEACHER_PRO_TRIAL_DAYS}(?!\\d)`);

describe('/education/for-schools: free days with a card, then the monthly price', () => {
  for (const locale of EDUCATION_LOCALES) {
    const c = getForSchoolsContent(locale);

    it(`${locale}: the hero lead names the free days and the price after them`, () => {
      const [lead] = splitLead(c.heroSubtitle);
      expect(lead).toMatch(DAYS);
      expect(lead).toContain('Teacher Pro');
      expect(lead).toContain(P.price);
      expect(lead).not.toMatch(NO_CARD);
    });

    it(`${locale}: the trial block and the "is it free" answer promise the email the day before the charge`, () => {
      for (const text of [c.freeForeverBody, c.faqs[0].a]) {
        expect(text).toMatch(DAYS);
        expect(text).toMatch(DAY_BEFORE);
        expect(text.search(DAYS)).toBeLessThan(text.indexOf(P.price));
      }
    });

    it(`${locale}: every trial mention says a card is needed and names the price`, () => {
      for (const text of [c.heroSubtitle, c.freeForeverBody, c.faqs[0].a]) {
        expect(text).toMatch(NEEDS_CARD);
        expect(text).toContain(P.price);
      }
    });

    it(`${locale}: never offers a free plan or class tools without a card`, () => {
      for (const text of [c.heroSubtitle, c.freeForeverTitle, c.freeForeverBody, ...c.faqs.map((f) => f.a)]) {
        expect(text).not.toMatch(NO_CARD);
        expect(text).not.toMatch(FREE_PLAN);
      }
    });
  }
});
