import { describe, expect, it } from 'vitest';
import { teacherDay2Value } from '../teacherDay2Value';
import { DAY2_CHECKOUT_SOURCE, day2ReportUrl, day2UpgradeUrl } from '@/lib/education/day2ValueEmail';
import { resultsTrialCopy } from '@/lib/education/pro/trialCtaCopy';
import { TEACHER_PRO_TRIAL_DAYS } from '@/lib/education/pro/trialDays';
import { isProOfferEntry } from '@/lib/education/pro/upgradeEntry';

const LOCALES = ['en', 'he', 'sv', 'ja', 'es', 'ru'] as const;

/** Names no plan: a teacher whose card trial ended has none. The hard line is forbidden too, a trial can leave a card on file. */
const REASSURANCE: Record<(typeof LOCALES)[number], string> = {
  en: 'Your class, students and results stay saved. You will not be charged unless you choose Teacher Pro.',
  es: 'Tu clase, tus estudiantes y sus resultados quedan guardados. No te cobraremos a menos que elijas Teacher Pro.',
  he: 'הכיתה, התלמידים והתוצאות שלך נשמרים. אין שום חיוב אלא אם בוחרים ב-Teacher Pro.',
  sv: 'Din klass, dina elever och resultaten finns sparade. Vi debiterar dig inte om du inte själv väljer Teacher Pro.',
  ja: 'クラス、生徒、結果はそのまま保存されます。Teacher Proを選ばない限り、請求されることはありません。',
  ru: 'Ваш класс, ученики и результаты сохраняются. Мы не спишем деньги, пока вы сами не выберете Teacher Pro.',
};

const FORBIDDEN_HARD_CLAIM = 'no card required, nothing renews automatically';

const esc = (url: string) => url.replace(/&/g, '&amp;');

describe('teacherDay2Value', () => {
  it('states how many students joined and games were played, and links the report and Teacher Pro', () => {
    const { subject, html, replyTo } = teacherDay2Value({
      fullName: 'Ada',
      locale: 'en',
      studentsJoined: 4,
      gamesPlayed: 7,
    });
    expect(subject).toContain('4');
    expect(subject).toContain('7');
    expect(html).toContain('4 students joined, 7 games played');
    expect(html).toContain(esc(day2ReportUrl('en')));
    expect(html).toContain(esc(day2UpgradeUrl('en')));
    expect(html).toContain(resultsTrialCopy('en').trialCta);
    expect(html).toContain('$9');
    expect(html).toContain('Ada');
    expect(replyTo).toBe('lexiclash.game@gmail.com');
  });

  it('renders Hebrew RTL and does not fall back to the English lead', () => {
    const { html, subject } = teacherDay2Value({
      fullName: 'מורה',
      locale: 'he',
      studentsJoined: 2,
      gamesPlayed: 1,
    });
    expect(html).toContain('dir="rtl"');
    expect(html).toContain(esc(day2ReportUrl('he')));
    expect(html).toContain(esc(day2UpgradeUrl('he')));
    expect(subject).not.toContain('students joined');
    expect(html).not.toContain('students joined');
  });

  it('escapes the teacher name and has copy for every teacher locale', () => {
    const nasty = teacherDay2Value({ fullName: '<Ada>', locale: 'en', studentsJoined: 0, gamesPlayed: 0 });
    expect(nasty.html).toContain('&lt;Ada&gt;');
    expect(nasty.html).not.toContain('<Ada>');
    expect(nasty.html).toContain('0 students joined, 0 games played');
    for (const locale of LOCALES) {
      const out = teacherDay2Value({ fullName: 'T', locale, studentsJoined: 3, gamesPlayed: 5 });
      expect(out.subject.length).toBeGreaterThan(0);
      expect(out.html).toContain(esc(day2ReportUrl(locale)));
      expect(out.html).toContain(esc(day2UpgradeUrl(locale)));
      expect(out.html).toMatch(/\$9|9\$/);
    }
  });

  it.each(LOCALES)('%s: the trial is the button, the report is the secondary link, and the nothing-is-charged line precedes the price', (locale) => {
    const { html } = teacherDay2Value({ fullName: 'Ada', locale, studentsJoined: 4, gamesPlayed: 7, offer: 'trial' });
    const report = html.indexOf(esc(day2ReportUrl(locale)));
    const reassurance = html.indexOf(REASSURANCE[locale]);
    const firstPrice = html.search(/\$9|9\$/);
    const pro = html.indexOf(esc(day2UpgradeUrl(locale)));
    const trialLabel = resultsTrialCopy(locale).trialCta;

    expect(report).toBeGreaterThan(-1);
    expect(reassurance).toBeGreaterThan(-1);
    expect(firstPrice).toBeGreaterThan(reassurance);
    expect(html).toContain(trialLabel);
    expect(html.toLowerCase()).not.toContain(FORBIDDEN_HARD_CLAIM);
    expect(html).not.toContain('/י');
    expect(html).toContain(String(TEACHER_PRO_TRIAL_DAYS));
    expect(html).not.toMatch(/free plan|plan gratuito|תוכנית החינמית|kostnadsfria planen|無料プラン|бесплатный план/i);
    expect(day2UpgradeUrl(locale)).toContain(`source=${DAY2_CHECKOUT_SOURCE}`);
    expect(isProOfferEntry(DAY2_CHECKOUT_SOURCE)).toBe(true);

    const reportAnchor = html.slice(html.lastIndexOf('<a', report), html.indexOf('</a>', report));
    const proAnchor = html.slice(html.lastIndexOf('<a', pro), html.indexOf('</a>', pro));
    const buttonCell = html.slice(html.lastIndexOf('<td', pro), pro);
    expect(buttonCell).toMatch(/border-(right|left)-width:6px/);
    expect(proAnchor).not.toContain('text-decoration:underline');
    expect(proAnchor).toContain(trialLabel);
    expect(reportAnchor).toContain('text-decoration:underline');
    expect(report).toBeGreaterThan(pro);
  });

  it('uses the $9/month upgrade button once the trial is used, and no checkout CTA for Pro, a live trial, or past-due billing', () => {
    const paid = teacherDay2Value({ fullName: 'Ada', locale: 'en', studentsJoined: 4, gamesPlayed: 7, offer: 'upgrade' });
    expect(paid.html).toContain(resultsTrialCopy('en').upgradeCta);
    expect(paid.html).toContain(esc(day2UpgradeUrl('en')));
    const upgrade = paid.html.indexOf(esc(day2UpgradeUrl('en')));
    const upgradeCell = paid.html.slice(paid.html.lastIndexOf('<td', upgrade), upgrade);
    expect(upgradeCell).toMatch(/border-(right|left)-width:6px/);
    expect(paid.html).toContain(esc(day2ReportUrl('en')));

    const hidden = teacherDay2Value({ fullName: 'Ada', locale: 'en', studentsJoined: 4, gamesPlayed: 7, offer: 'none' });
    expect(hidden.html).not.toContain(esc(day2UpgradeUrl('en')));
    expect(hidden.html).not.toContain(resultsTrialCopy('en').trialCta);
    expect(hidden.html).not.toContain(resultsTrialCopy('en').upgradeCta);
    const report = hidden.html.indexOf(esc(day2ReportUrl('en')));
    const reportCell = hidden.html.slice(hidden.html.lastIndexOf('<td', report), report);
    expect(reportCell).toMatch(/border-(right|left)-width:6px/);
    expect(hidden.html).toContain(REASSURANCE.en);
    expect(hidden.html).not.toMatch(/Teacher Pro is \$9/);
  });

  it.each(LOCALES)('%s: uses the neo layout with mascot art and the class numbers as stats', (locale) => {
    const { html } = teacherDay2Value({ fullName: 'Ada', locale, studentsJoined: 4, gamesPlayed: 7 });
    expect(html).toMatch(/\/email\/art\/[a-z-]+\.png/);
    expect(html).toMatch(/font-size:30px;line-height:1;">4</);
    expect(html).toMatch(/font-size:30px;line-height:1;">7</);
    if (locale === 'he') expect(html).toContain('dir="rtl"');
  });
});
