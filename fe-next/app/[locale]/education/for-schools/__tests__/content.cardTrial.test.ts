import { describe, expect, it } from 'vitest';
import { EDUCATION_LOCALES, getForSchoolsContent } from '../content';
import { PRO_COPY_PARAMS as P } from '@/lib/education/proFeatures';
import { FREE_TIER_LIMITS } from '@/lib/education/freeTierLimits';
import { splitLead } from '@/components/landing/splitLead';

// The free plan needs no card; the Teacher Pro trial does (since PR 1905). Both facts sit in the
// same paragraphs, so "no card" is checked per sentence: never in one that talks about Teacher Pro.
const NO_CARD = /no (credit )?card|без (кредитной )?карты|בלי כרטיס|inget (kredit)?kort|カード(登録)?不要|sin tarjeta/i;
const NEEDS_CARD = /card (is )?needed|needs a card|нужна карта|נדרש כרטיס|kort krävs|カード(の)?登録が必要|se pide tarjeta/i;
const sentences = (text: string) => text.split(/(?<=[.!?])\s+|(?<=。)/);

describe('/education/for-schools: free plan first, card-required trial second', () => {
  for (const locale of EDUCATION_LOCALES) {
    const c = getForSchoolsContent(locale);

    it(`${locale}: the hero lead is the free no-card plan with its real limits, not the Pro trial`, () => {
      const [lead] = splitLead(c.heroSubtitle);
      expect(lead).toMatch(NO_CARD);
      expect(lead).not.toContain('Teacher Pro');
      for (const cap of [P.classes, P.students, FREE_TIER_LIMITS.liveClassGamesPerMonth]) {
        expect(lead).toContain(String(cap));
      }
    });

    it(`${locale}: the free-plan block and the "is it free" answer open with the free plan too`, () => {
      for (const text of [c.freeForeverBody, c.faqs[0].a]) {
        const free = text.search(NO_CARD);
        expect(free).toBeGreaterThan(-1);
        expect(free).toBeLessThan(text.indexOf('Teacher Pro'));
        expect(text).toContain(String(FREE_TIER_LIMITS.liveClassGamesPerMonth));
      }
    });

    it(`${locale}: every trial mention still says a card is needed and names the price`, () => {
      for (const text of [c.heroSubtitle, c.freeForeverBody, c.faqs[0].a]) {
        expect(text).toMatch(NEEDS_CARD);
        expect(text).toContain(P.price);
      }
      for (const text of [c.heroSubtitle, c.freeForeverBody, ...c.faqs.map((f) => f.a)]) {
        for (const s of sentences(text)) if (s.includes('Teacher Pro')) expect(s).not.toMatch(NO_CARD);
      }
    });
  }
});
