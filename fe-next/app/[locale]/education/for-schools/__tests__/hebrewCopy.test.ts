import { describe, expect, it } from 'vitest';
import { he } from '@/translations/he.js';
import { getForSchoolsContent } from '../content';

const education = (he as unknown as { education: Record<string, unknown> }).education;
const form = (education.forSchools as { form: Record<string, string> }).form;

/** Everything the Hebrew page prints from its own content file, the quote form and the package cards. */
const pageCopy = JSON.stringify([getForSchoolsContent('he'), form, education.packages]);

describe('/he/education/for-schools copy', () => {
  it.each(['שמך', 'תפקידך', 'אותך', 'שלך"', 'ספר לנו'])('addresses the reader in the plural, never "%s"', (singular) => {
    expect(pageCopy).not.toContain(singular);
  });

  it('asks for a name, a role and interests without singular forms', () => {
    expect(form.full_name).toBe('שם מלא');
    expect(form.role).toBe('תפקיד');
    expect(form.interests_legend).toContain('אתכם');
  });

  it.each(['מרחיבים לכיתה', 'תשלום עצמי', 'טבילה'])('has no literal translation "%s"', (literal) => {
    expect(pageCopy).not.toContain(literal);
  });

  it.each(['Clever', 'ClassLink', 'מחוז'])('names no US-only school system or role "%s"', (term) => {
    expect(pageCopy).not.toContain(term);
  });
});
