import { describe, expect, it } from 'vitest';
import { getPrincipalContent } from '../content';

const { metaTitle: _t, metaDescription: _d, ogTitle: _ot, ogDescription: _od, ...body } = getPrincipalContent('he');
const copy = JSON.stringify(body);

describe('/he/education/for-principals copy', () => {
  it.each(['Clever', 'ClassLink', 'מחוז'])('names no US-only school system or role "%s"', (term) => {
    expect(copy).not.toContain(term);
  });

  it('asks for the quote in the plural imperative, like the rest of the page', () => {
    expect(body.heroCta).toBe('בקשו הצעת מחיר');
    expect(body.closingCta).toBe('בקשו הצעת מחיר');
    expect(body.quoteTitle).toMatch(/^בקשו/);
  });
});
