import { describe, expect, it } from 'vitest';
import { EDUCATION_LOCALES, getForSchoolsContent } from '../content';
import { PRO_COPY_PARAMS as P } from '@/lib/education/proFeatures';

// The per-class plan was retired for a per-teacher school plan. English moved over first and
// the other locales kept selling the old one (class streaks, priority support, price on request).
const RETIRED_PLAN =
  /class plan|class (win )?streak|priority support|plan de clase|rachas de clase|soporte prioritario|a solicitud|klassplan|klasstreak|prioriterad support|på begäran|クラスプラン|連続記録|優先サポート|価格はご相談|плана для класса|серии побед|приоритетную поддержку|по запросу/i;
const TEACHER_MINIMUM = new RegExp(`(?<!\\d)${P.schoolMin}(?!\\d)`);

// Hebrew is rewritten separately (PR #2609), with its own wording and tests.
const LOCALES = EDUCATION_LOCALES.filter((locale) => locale !== 'he');

describe('/education/for-schools: every locale sells the current school plan', () => {
  for (const locale of LOCALES) {
    const c = getForSchoolsContent(locale);

    it(`${locale}: never mentions the retired class plan`, () => {
      expect(JSON.stringify(c)).not.toMatch(RETIRED_PLAN);
    });

    it(`${locale}: states the per-teacher price with its teacher minimum`, () => {
      for (const text of [c.freeForeverBody, c.leadIntro, c.faqs[1].a, c.faqs[4].a]) {
        expect(text).toContain(P.schoolPrice);
        expect(text).toMatch(TEACHER_MINIMUM);
      }
    });

    it(`${locale}: every lead CTA asks for a quote, like the form it opens`, () => {
      expect(c.heroCta2).toMatch(/quote|цен|offert|見積|cotización/i);
      expect(c.closingCta).toBe(c.heroCta2);
      expect(c.leadTitle).toBe(c.heroCta2);
    });
  }
});
