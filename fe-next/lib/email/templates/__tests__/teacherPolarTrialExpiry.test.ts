import { escapeHtml } from '@/lib/email/kit/neoEmail';
import { describe, it, expect } from 'vitest';
import { teacherPolarTrialExpiry } from '../teacherPolarTrialExpiry';
import { polarTrialExpiryUpgradeUrl } from '@/lib/education/polarTrialExpiryJourney';

describe('teacherPolarTrialExpiry', () => {
  it('puts the t-0 Polar upgrade URL in the CTA', () => {
    const { subject, html } = teacherPolarTrialExpiry({
      full_name: 'Maya',
      locale: 'en',
      bucket: 't-0',
      trialExpiresAt: '2026-10-15T00:00:00.000Z',
    });
    expect(subject).toBe('Your Teacher Pro trial has ended');
    expect(html).toContain(escapeHtml(polarTrialExpiryUpgradeUrl('en', 't-0')));
    expect(html).toContain('Maya');
    expect(html).toContain('$9');
  });

  it('renders Hebrew RTL winback copy', () => {
    const { html } = teacherPolarTrialExpiry({
      full_name: 'מורה',
      locale: 'he',
      bucket: 't+3',
      trialExpiresAt: '2026-10-12T00:00:00.000Z',
    });
    expect(html).toContain('dir="rtl"');
    expect(html).toContain(escapeHtml(polarTrialExpiryUpgradeUrl('he', 't+3')));
    expect(html).not.toContain('Keep Teacher Pro');
  });

  it('escapes a hostile display name', () => {
    const { html } = teacherPolarTrialExpiry({
      full_name: '<script>alert(1)</script>',
      locale: 'en',
      bucket: 't-0',
      trialExpiresAt: '2026-10-15T00:00:00.000Z',
    });
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('t+14 tells a teacher with classes that they are still there, with real numbers', () => {
    const { subject, html } = teacherPolarTrialExpiry({
      full_name: 'Maya',
      locale: 'en',
      bucket: 't+14',
      trialExpiresAt: '2026-10-01T00:00:00.000Z',
      stats: { classrooms: 3, gamesLast30d: 7 },
    });
    expect(subject).toBe('Your classes are still here');
    expect(html).toContain('Your 3 classes are still on LexiClash');
    expect(html).toContain('7 live games in the last 30 days');
    expect(html).toContain(escapeHtml(polarTrialExpiryUpgradeUrl('en', 't+14')));
  });

  it('uses singular copy for one class and one game', () => {
    const { html } = teacherPolarTrialExpiry({
      full_name: 'Maya',
      locale: 'en',
      bucket: 't+30',
      trialExpiresAt: '2026-09-15T00:00:00.000Z',
      stats: { classrooms: 1, gamesLast30d: 1 },
    });
    expect(html).toContain('Your class is still on LexiClash');
    expect(html).toContain('1 live game in the last 30 days');
    expect(html).toContain(escapeHtml(polarTrialExpiryUpgradeUrl('en', 't+30')));
  });

  it('omits the games line when no games were played', () => {
    const { html } = teacherPolarTrialExpiry({
      full_name: 'Maya',
      locale: 'en',
      bucket: 't+14',
      trialExpiresAt: '2026-10-01T00:00:00.000Z',
      stats: { classrooms: 2, gamesLast30d: 0 },
    });
    expect(html).toContain('Your 2 classes');
    expect(html).not.toContain('live game');
  });

  it.each([
    ['no classes', { classrooms: 0, gamesLast30d: 0 }],
    ['stats unavailable', null],
  ])('never claims classes exist when there are %s', (_label, stats) => {
    const { subject, html } = teacherPolarTrialExpiry({
      full_name: 'Maya',
      locale: 'en',
      bucket: 't+14',
      trialExpiresAt: '2026-10-01T00:00:00.000Z',
      stats,
    });
    expect(subject).not.toMatch(/classes/i);
    expect(html).not.toMatch(/classes are still|class is still/);
    expect(html).toContain('ended on');
  });

  it('renders Hebrew win-back with counts', () => {
    const { subject, html } = teacherPolarTrialExpiry({
      full_name: 'מורה',
      locale: 'he',
      bucket: 't+30',
      trialExpiresAt: '2026-09-15T00:00:00.000Z',
      stats: { classrooms: 2, gamesLast30d: 5 },
    });
    expect(html).toContain('dir="rtl"');
    expect(subject).toBe('הכיתות שלך עדיין מחכות');
    expect(html).toContain('2 הכיתות שלך');
    expect(html).toContain('5 משחקים חיים');
  });
});

describe('the first email, which always arrives after the trial ended', () => {
  // The job never sends it before the stored end, and it can arrive a day later.
  it.each([
    ['en', 'Your Teacher Pro trial has ended', 'ended on', /today|last day|ends/i],
    ['he', 'תקופת הניסיון של Teacher Pro הסתיימה', 'הסתיימה ב-', /היום האחרון|מסתיימת/],
    ['sv', 'Din provperiod med Teacher Pro har tagit slut', 'tog slut den', /i dag|sista dagen/i],
    ['ja', 'Teacher Pro の無料体験が終了しました', 'に終了しました', /本日|最終日/],
    ['es', 'Tu prueba de Teacher Pro ha terminado', 'terminó el', /hoy|último día/i],
    ['ru', 'Пробный период Teacher Pro закончился', 'закончился', /сегодня|последний день/i],
  ] as const)('%s says the trial ended, never that it ends today', (locale, subjectLine, ended, running) => {
    const { subject, html } = teacherPolarTrialExpiry({ full_name: 'Maya', locale, bucket: 't-0', trialExpiresAt: '2026-10-15T12:00:00.000Z' });
    const date = new Date('2026-10-15T12:00:00.000Z').toLocaleDateString(
      { en: 'en-US', he: 'he-IL', sv: 'sv-SE', ja: 'ja-JP', es: 'es-ES', ru: 'ru-RU' }[locale],
      { year: 'numeric', month: 'long', day: 'numeric' },
    );
    expect(subject).toBe(subjectLine);
    expect(html).toContain(ended);
    expect(html).toContain(date);
    expect(`${subject} ${html.replace(/<style[\s\S]*?<\/style>|<[^>]+>/g, ' ')}`).not.toMatch(running);
  });
});

describe('teacherPolarTrialExpiry neo layout', () => {
  const buckets = ['t-0', 't+3', 't+14', 't+30'] as const;
  it.each(['en', 'he'] as const)('%s renders every bucket on the neo layout without em-dashes', (locale) => {
    for (const bucket of buckets) {
      const { subject, html } = teacherPolarTrialExpiry({
        full_name: 'Maya', locale, bucket, trialExpiresAt: '2026-10-01T00:00:00.000Z', stats: { classrooms: 2, gamesLast30d: 3 },
      });
      expect(html).toMatch(/\/email\/art\/[a-z-]+\.png/);
      expect(html).toMatch(/border-(right|left)-width:6px/);
      expect(html).not.toMatch(/undefined|\[object|NaN/);
      expect(`${subject}${html}`).not.toContain('—');
      expect(html).toContain(escapeHtml(polarTrialExpiryUpgradeUrl(locale, bucket)));
    }
  });

  it('the first email shows the hourglass', () => {
    const { html } = teacherPolarTrialExpiry({ full_name: 'Maya', locale: 'en', bucket: 't-0', trialExpiresAt: '2026-10-15T00:00:00.000Z' });
    expect(html).toContain('/email/art/hourglass.png');
  });
});
