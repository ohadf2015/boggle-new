// @vitest-environment happy-dom
import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { PRO_COPY_PARAMS } from '@/lib/education/proFeatures';
import ContactPage from '../page';

vi.mock('../PageClient', () => ({ default: ({ children }: { children: React.ReactNode }) => <main>{children}</main> }));

const LOCALES = ['en', 'he', 'sv', 'es', 'ja', 'ru'];

async function mainText(locale: string) {
  const { container } = render(await ContactPage({ params: Promise.resolve({ locale }) }));
  return [...container.querySelectorAll('main h2, main p, main li, main summary, main details > :not(summary)')]
    .filter((el, _i, all) => !all.some((other) => other !== el && other.contains(el)))
    .map((el) => el.textContent)
    .join(' ');
}

function words(text: string, locale: string) {
  if (locale === 'ja') return text.replace(/[\s。、！？「」（）・]/g, '').length / 2;
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

describe.each(LOCALES)('/%s/contact', (locale) => {
  it('has at least 200 words of server-rendered text', async () => {
    expect(words(await mainText(locale), locale)).toBeGreaterThanOrEqual(200);
  });

  it('names the operator, the deletion page and the live teacher price', async () => {
    const text = await mainText(locale);
    expect(text).toContain('Ohad Fisher');
    expect(text).toContain('lexiclash.game@gmail.com');
    expect(text).toContain(`lexiclash.live/${locale}/account/delete`);
    expect(text).toContain(PRO_COPY_PARAMS.price);
  });

  it('promises nothing the product does not have', async () => {
    expect(await mainText(locale)).not.toMatch(/discord|reddit|\b(?:12|30|48)\b/i);
  });
});
