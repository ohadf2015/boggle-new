/**
 * Public classroom compare pages must link Teacher Pro checkout.
 * Schools & departments ($49/teacher/year) stay lead-capture and are not linked here.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TEACHER_PRO_PRICE_USD } from '@/lib/education/freeTierLimits';
import { TEACHER_PRO_TRIAL_DAYS } from '@/lib/education/pro/trialDays';
import { teacherProCompareCheckoutCopy } from '@/components/education/TeacherProCompareCheckoutStrip';

const ROOT = join(__dirname, '..', '..', '..');
const LOCALE = join(ROOT, 'app', '[locale]');
const STRIP = join(ROOT, 'components', 'education', 'TeacherProCompareCheckoutStrip.tsx');
const FOIL = readFileSync(join(ROOT, 'components', 'seo', 'VsFoilPage.tsx'), 'utf8');

/** A page plus its sibling copy.ts, where localized pages keep their text. */
const pageSource = (slug: string) => {
  const copy = join(LOCALE, slug, 'copy.ts');
  return readFileSync(join(LOCALE, slug, 'page.tsx'), 'utf8') + (existsSync(copy) ? readFileSync(copy, 'utf8') : '');
};
/** Pages rendered through VsFoilPage get the strip from it. */
const mounted = (page: string) => (/<VsFoilPage\b/.test(page) ? FOIL : page);

/** Classroom compare pages, not consumer word-game foils. */
const EDUCATION = [
  'lexiclash-vs-kahoot',
  'lexiclash-vs-mentimeter',
  'lexiclash-vs-padlet',
  'lexiclash-vs-peardeck',
  'lexiclash-vs-gimkit',
  'lexiclash-vs-blooket',
  'lexiclash-vs-quizlet',
  'lexiclash-vs-socrative',
  'lexiclash-vs-wayground',
  'lexiclash-vs-wooclap',
  'lexiclash-vs-classpoint',
  'lexiclash-vs-nearpod',
  'lexiclash-vs-wordwall',
  'lexiclash-vs-flocabulary',
  'lexiclash-vs-freerice',
  'lexiclash-vs-kahoot-gimkit-vocabulary',
  'lexiclash-vs-vocabularyspellingcity',
  'lexiclash-vs-wordwall-kahoot-quizlet',
] as const;

const NOT_EDUCATION = [
  'lexiclash-vs-apalabrados',
  'lexiclash-vs-cabanagrams',
  'lexiclash-vs-popple',
  'lexiclash-vs-puzzly-words',
  'lexiclash-vs-scrabble',
  'lexiclash-vs-wordfeud',
  'lexiclash-vs-wordle',
] as const;

describe('Teacher Pro checkout strip on classroom compare pages', () => {
  const strip = readFileSync(STRIP, 'utf8');

  it('is a server component that links /teacher/upgrade with the real price and trial length', () => {
    expect(strip).not.toMatch(/^['"]use client['"]/m);
    expect(strip).not.toMatch(/useLanguage/);
    expect(strip).toContain("'/teacher/upgrade'");
    expect(strip).toContain('TEACHER_PRO_PRICE_USD');
    expect(strip).toContain('TEACHER_PRO_TRIAL_DAYS');
    expect(strip).not.toContain('FREE_TIER_LIMITS');
    expect(strip).not.toMatch(/lexiclash\.com/);
    expect(strip).not.toMatch(/\b39\b/);
    expect(strip).not.toMatch(/classroom-plan|plan=classroom/);
  });

  it('states 7 days, the card, $9 after and cancelling, and offers no free plan', () => {
    const copy = teacherProCompareCheckoutCopy('en');
    expect(copy.heading).toContain(`$${TEACHER_PRO_PRICE_USD}`);
    expect(copy.body).toContain(`${TEACHER_PRO_TRIAL_DAYS} days free, then $${TEACHER_PRO_PRICE_USD} a month`);
    expect(copy.cta).toContain(`${TEACHER_PRO_TRIAL_DAYS} days`);
    expect(copy.note).toMatch(/Card needed/);
    expect(copy.note).toMatch(/Cancel anytime/);
    expect(TEACHER_PRO_PRICE_USD).toBe(9);
    expect(TEACHER_PRO_TRIAL_DAYS).toBe(7);
    for (const locale of ['en', 'he', 'es', 'sv', 'ja', 'ru']) {
      const c = teacherProCompareCheckoutCopy(locale);
      const all = `${c.heading} ${c.body} ${c.cta} ${c.note}`;
      expect(all, locale).not.toMatch(/free plan|free stays free|free forever|plan gratis|gratisplan|無料プラン|бесплатный план|התוכנית החינמית/i);
      expect(all, locale).not.toMatch(/[{}]/);
    }
  });

  it('names the plan in the page language, eyebrow included', () => {
    expect(teacherProCompareCheckoutCopy('he').eyebrow).toBe('פרו למורים');
    expect(teacherProCompareCheckoutCopy('en').eyebrow).toBe('Teacher Pro');
    expect(strip).not.toMatch(/>Teacher Pro</);
  });

  it('mounts once on every education compare page and nowhere on word-game foils', () => {
    for (const slug of EDUCATION) {
      const page = readFileSync(join(LOCALE, slug, 'page.tsx'), 'utf8');
      const host = mounted(page);
      expect(host, slug).toContain('<TeacherProCompareCheckoutStrip locale={locale} />');
      expect(host.match(/<TeacherProCompareCheckoutStrip/g)?.length, slug).toBe(1);
      expect(page, slug).not.toMatch(/lexiclash\.com/);
    }
    for (const slug of NOT_EDUCATION) {
      const page = readFileSync(join(LOCALE, slug, 'page.tsx'), 'utf8');
      expect(page, slug).not.toMatch(/<VsFoilPage\b/);
      expect(page, slug).not.toContain('TeacherProCompareCheckoutStrip');
      expect(page, slug).not.toContain('teacher/upgrade');
    }
    const discovered = readdirSync(LOCALE).filter((n) => n.startsWith('lexiclash-vs-'));
    const known = new Set<string>([...EDUCATION, ...NOT_EDUCATION]);
    expect(discovered.filter((n) => !known.has(n))).toEqual([]);
  });

  it('stops claiming the free tier has no upgrade on Kahoot and Wordwall', () => {
    const kahoot = pageSource('lexiclash-vs-kahoot');
    const wordwall = pageSource('lexiclash-vs-wordwall');
    expect(kahoot).not.toMatch(/no upgrade screen/i);
    expect(kahoot).toMatch(/Teacher Pro \(\$9\/mo\)/);
    expect(kahoot).toMatch(/calm-mode pressure dials/);
    expect(kahoot).toMatch(/free for 7 days with a card, then Teacher Pro is \$9 a month/);
    expect(kahoot).not.toMatch(/3 classes × 50 students/);
    expect(wordwall).not.toMatch(/never gates features behind a paywall/);
    expect(wordwall).not.toMatch(/\$0 forever/);
    expect(wordwall).toMatch(/Teacher Pro \(\$9\/mo\)/);
    expect(wordwall).toMatch(/free for 7 days with a card, then Teacher Pro is \$9 a month/);
  });
});

describe('classroom SEO landings that already name Teacher Pro', () => {
  const CLASSROOM_SEO = [
    'word-games-for-the-classroom',
    'bell-ringer-word-games',
    'substitute-teacher-word-games',
    'vocabulary-games-for-middle-school',
  ] as const;

  it('mounts the server checkout strip once and does not open a Classroom checkout', () => {
    for (const slug of CLASSROOM_SEO) {
      const page = readFileSync(join(LOCALE, slug, 'page.tsx'), 'utf8');
      const content = readFileSync(join(LOCALE, slug, 'content.ts'), 'utf8');
      expect(content, slug).toMatch(/Teacher Pro/);
      expect(content, slug).toMatch(/\$9/);
      expect(page, slug).toContain('<TeacherProCompareCheckoutStrip locale={locale} />');
      expect(page.match(/<TeacherProCompareCheckoutStrip/g)?.length, slug).toBe(1);
      expect(page, slug).not.toMatch(/^['"]use client['"]/m);
      expect(page, slug).not.toMatch(/\b39\b/);
      expect(page, slug).not.toMatch(/plan=classroom/);
    }
  });
});
