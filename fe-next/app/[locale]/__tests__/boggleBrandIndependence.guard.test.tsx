// @vitest-environment happy-dom
import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { BRAND_INDEPENDENCE_NOTE } from '@/components/seo/BrandIndependenceNote';
import HubPage from '../play-boggle-online-free/page';
import FiveByFivePage from '../play-boggle-5x5-online/page';
import WordShakePage from '../boggle-word-shake-free/page';
import KidsPage from '../education/boggle-for-kids/page';
import ClassroomPage from '../education/boggle-for-the-classroom/page';

vi.mock('../boggle-word-shake-free/PageClient', () => ({ default: () => null }));

type Locale = keyof typeof BRAND_INDEPENDENCE_NOTE;
type LocalePage = (props: { params: Promise<{ locale: string }> }) => Promise<React.ReactElement>;

const LOCALES: Locale[] = ['en', 'he', 'es', 'sv', 'ja', 'ru'];
const STYLE: Record<Locale, RegExp> = {
  en: /Boggle-style/i,
  he: /בסגנון בוגל/,
  es: /estilo Boggle/,
  sv: /Boggle-liknande/,
  ja: /Boggle風/,
  ru: /в стиле Боггла/,
};
const CASES: Array<[string, LocalePage, Locale]> = [
  ['play-boggle-online-free', HubPage, 'en'],
  ['play-boggle-5x5-online', FiveByFivePage, 'en'],
  ['boggle-word-shake-free', WordShakePage, 'en'],
  ...LOCALES.flatMap((l): Array<[string, LocalePage, Locale]> => [
    ['boggle-for-kids', KidsPage, l],
    ['boggle-for-the-classroom', ClassroomPage, l],
  ]),
];

const PRESENTED_AS_BOGGLE =
  /free online boggle\b(?!-style| apps?\b)|play boggle online with (?:your|up to)|classroom boggle\b|boggle rebuilt|play boggle now|free boggle experience/i;

describe.each(CASES)('/%s is Boggle-style, not Boggle', (_slug, Page, locale) => {
  const load = async () => render(await Page({ params: Promise.resolve({ locale }) })).container;

  it(`${locale}: shows the independence sentence once, in the hero`, async () => {
    const container = await load();
    const notes = [...container.querySelectorAll('p')].filter((p) => p.textContent === BRAND_INDEPENDENCE_NOTE[locale]);
    expect(notes).toHaveLength(1);
    expect(notes[0].closest('header')?.querySelector('h1')).not.toBeNull();
    expect(notes[0].closest('.sr-only, details, [hidden]')).toBeNull();
  });

  it(`${locale}: the H1 says "Boggle-style"`, async () => {
    expect((await load()).querySelector('h1')?.textContent).toMatch(STYLE[locale]);
  });

  it(`${locale}: body and JSON-LD never call our game Boggle`, async () => {
    const container = await load();
    expect(container.textContent).not.toMatch(PRESENTED_AS_BOGGLE);
    const nodes = [...container.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent!));
    expect(nodes.length).toBeGreaterThan(0);
    for (const node of nodes.filter((n) => n['@type'] !== 'FAQPage')) {
      for (const text of [node.name, node.headline, node.description]) {
        if (/boggle|בוגל|боггл/i.test(text ?? '')) expect(text).toMatch(STYLE[locale]);
      }
    }
  });
});
