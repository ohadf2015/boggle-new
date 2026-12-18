import { describe, it, expect } from 'vitest';
import { keepClassesOfferCopy, schoolQuoteHrefFor, KEEP_CLASSES_COPY_LOCALES } from '../keepClassesOfferCopy';

describe('keepClassesOfferCopy', () => {
  it('covers all six app locales', () => {
    expect(KEEP_CLASSES_COPY_LOCALES.sort()).toEqual(['en', 'es', 'he', 'ja', 'ru', 'sv']);
  });

  it('English: two ways, Teacher Pro at $9/mo, and the existing school quote copy', () => {
    const c = keepClassesOfferCopy('en');
    expect(c.title).toBe('Two ways to keep your classes and lists');
    expect(c.proCta).toBe('Keep Teacher Pro: $9/mo');
    expect(c.keepCta).toBe('Keep Teacher Pro ($9/mo)');
    expect(c.schoolCta).toBe('Get a school quote');
    expect(c.schoolNote).toContain('$49');
    expect(c.schoolNote).toContain('5');
    expect(c.dir).toBeUndefined();
  });

  it('Hebrew is RTL and keeps $9 isolated', () => {
    const c = keepClassesOfferCopy('he');
    expect(c.dir).toBe('rtl');
    expect(c.title).toContain('שתי דרכים');
    expect(c.keepCta).toContain('$9');
  });

  it('regional locales fall back to their base language, unknown ones to English', () => {
    expect(keepClassesOfferCopy('he-IL').title).toBe(keepClassesOfferCopy('he').title);
    expect(keepClassesOfferCopy('fr').title).toBe(keepClassesOfferCopy('en').title);
  });

  it('school quote href goes to the existing for-schools page with the placement as source', () => {
    expect(schoolQuoteHrefFor('en', 'trial_ended_school_quote')).toBe('/en/education/for-schools?source=trial_ended_school_quote');
    expect(schoolQuoteHrefFor('he-IL', 'cancel_step_school_quote')).toBe('/he/education/for-schools?source=cancel_step_school_quote');
  });
});
