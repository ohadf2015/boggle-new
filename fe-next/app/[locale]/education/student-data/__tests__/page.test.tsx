import { describe, expect, it } from 'vitest';
import { generateMetadata } from '../page';
import { getStudentDataContent } from '../content';
import { contentByLocale } from '@/app/[locale]/legal/privacy/content';

const meta = (locale: string) => generateMetadata({ params: Promise.resolve({ locale }) });

describe('/education/student-data', () => {
  it('is indexed in en and he only', async () => {
    expect((await meta('he')).alternates?.canonical).toBe('https://www.lexiclash.live/he/education/student-data');
    expect((await meta('en')).robots).toMatchObject({ index: true });
    expect((await meta('sv')).robots).toMatchObject({ index: false });
  });

  it.each(['en', 'he'])('%s claims no certificate or conformance, and says every record type', (locale) => {
    const c = getStudentDataContent(locale);
    const blob = JSON.stringify(c);
    expect(blob).not.toMatch(/FERPA|COPPA|GDPR|compliant|certified/i);
    expect(c.stored).toHaveLength(6);
    expect(c.stored.every((r) => r.length === c.storedColumns.length)).toBe(true);
    for (const service of ['Railway', 'Supabase', 'ip-api.com', 'LogRocket', 'Sentry', 'PostHog', 'Google Analytics', 'Growth Radar']) expect(blob).toContain(service);
  });

  it('does not contradict the privacy policy on guest names', () => {
    expect(JSON.stringify(contentByLocale.en)).not.toMatch(/do(n't| not) provide a name/);
    expect(getStudentDataContent('en').stored[0][0]).toMatch(/Display name/);
  });

  it('gives the same 12 month limit for guest accounts as the privacy policy', () => {
    for (const policy of Object.values(contentByLocale)) expect(JSON.stringify(policy)).toMatch(/12 ?(months|meses|חודשים|か月|месяцев|månader)/);
    expect(getStudentDataContent('en').deleteSteps.map((s) => s.body).join()).toContain('12 months');
    expect(getStudentDataContent('he').deleteSteps.map((s) => s.body).join()).toContain('12 חודשים');
  });
});
