import { describe, it, expect } from 'vitest';
import { buildPrincipalPageLink, buildShareLink, getPrincipalShareCopy, buildMailto } from '../principalShare';

describe('principal share links', () => {
  it('points en/he at the principal page with source tags and a sanitised name', () => {
    const url = new URL(buildPrincipalPageLink({ origin: 'https://www.lexiclash.live', locale: 'he', surface: 'teacher_upgrade', name: 'Dana' })!);
    expect(url.pathname).toBe('/he/education/for-principals');
    expect(url.searchParams.get('src')).toBe('teacher_upgrade');
    expect(url.searchParams.get('utm_campaign')).toBe('send_to_principal');
    expect(url.searchParams.get('for')).toBe('Dana');
  });

  it('drops a link-like name and has no principal page for other locales', () => {
    const url = new URL(buildPrincipalPageLink({ origin: 'https://www.lexiclash.live', locale: 'en', surface: 'for_schools', name: 'evil.com' })!);
    expect(url.searchParams.has('for')).toBe(false);
    expect(buildPrincipalPageLink({ origin: 'https://www.lexiclash.live', locale: 'sv', surface: 'for_schools' })).toBeNull();
  });

  it('falls back to the localized for-schools page', () => {
    const url = new URL(buildShareLink({ origin: '', locale: 'sv', surface: 'for_schools' }));
    expect(url.origin).toBe('https://www.lexiclash.live');
    expect(url.pathname).toBe('/sv/education/for-schools');
  });

  it('has complete share copy in all six locales with the school price', () => {
    for (const l of ['en', 'he', 'sv', 'ja', 'es', 'ru']) {
      const c = getPrincipalShareCopy(l);
      for (const v of Object.values(c)) expect(v).toBeTruthy();
      expect(c.body).toContain('{link}');
      expect(c.subject).toContain('$49');
    }
    expect(buildMailto('a b', 'c\nd')).toBe('mailto:?subject=a%20b&body=c%0Ad');
  });
});
