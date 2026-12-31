import { isValidElement, type ReactNode } from 'react';
import { describe, it, expect, vi } from 'vitest';
import FAQPage from '../page';
import FAQLayout from '../layout';
import { contentByLocale } from '../content';
import { seoContent } from '../../(home)/seoContent';
import { loadTranslation } from '@/translations/loadTranslation';
import type { Language } from '@/types';

vi.mock('../PageClient', () => ({ default: () => null }));
vi.mock('@/components/seo/GuidesCalloutLink', () => ({ GuidesCalloutLink: () => null }));
vi.mock('@/components/seo/EducationCalloutLink', () => ({ EducationCalloutLink: () => null }));
vi.mock('@/components/seo/EsScrabbleCrossLink', () => ({ EsScrabbleCrossLink: () => null }));
vi.mock('@/components/seo/BreadcrumbJsonLd', () => ({ BreadcrumbJsonLd: () => null }));
vi.mock('@/components/landing/SeoKitBlock', () => ({ SeoKitBlock: () => null }));

type Props = Record<string, unknown>;
type Pair = { question: string; answer: string };

function elements(node: ReactNode, out: { type: unknown; props: Props }[] = []) {
  if (Array.isArray(node)) {
    node.forEach((child) => elements(child as ReactNode, out));
  } else if (isValidElement<Props>(node)) {
    out.push({ type: node.type, props: node.props });
    elements(node.props.children as ReactNode, out);
  }
  return out;
}

type Schema = { '@type'?: string; '@graph'?: Schema[]; mainEntity?: { name: string; acceptedAnswer: { text: string } }[] };

function schemas(tree: ReturnType<typeof elements>): Schema[] {
  const out: Schema[] = [];
  for (const el of tree) {
    if (el.type !== 'script') continue;
    const html = el.props.dangerouslySetInnerHTML as { __html: string } | undefined;
    const data = JSON.parse(html?.__html ?? String(el.props.children)) as Schema;
    out.push(...(data['@graph'] ?? [data]));
  }
  return out;
}

describe('FAQ page questions and structured data', () => {
  it.each(['en', 'he', 'es', 'sv', 'ja', 'ru'])('%s shows each question once and emits one matching FAQPage', async (locale) => {
    const params = Promise.resolve({ locale });
    const page = await FAQPage({ params });
    const layout = await FAQLayout({ params, children: page });
    const tree = elements(layout);
    const secondary = tree.find((el) => Array.isArray(el.props.features));
    expect(secondary).toBeDefined();
    expect((secondary!.props.features as string[]).length).toBeGreaterThan(0);

    const extra = secondary!.props.faq as Pair[];
    const main = contentByLocale[locale].items;
    for (const item of extra) {
      expect(main.map((m) => m.question)).not.toContain(item.question);
    }
    expect(extra).toHaveLength(locale === 'en' || locale === 'ru' ? 1 : 0);

    const all = schemas(tree);
    const faq = all.filter((s) => s['@type'] === 'FAQPage');
    expect(faq).toHaveLength(1);
    expect(faq[0].mainEntity!.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(
      [...main, ...extra].map((q) => [q.question, q.answer]),
    );
    expect(all.some((s) => s['@type'] === 'BreadcrumbList')).toBe(true);
    expect(all.some((s) => s['@type'] === 'WebPage')).toBe(true);

    const daily = main.find((item) => item.category === 'gameplay' && item.answer.includes('UTC'));
    const translations = (await loadTranslation(locale as Language)) as { faq: { a: { dailyChallenge: string } } };
    expect(translations.faq.a.dailyChallenge).toBe(daily?.answer);

    const adMarkers: Record<string, string> = {
      en: 'a banner in the mobile app',
      he: 'בבאנר באפליקציה לנייד',
      es: 'un banner en la app móvil',
      sv: 'en banner i mobilappen',
      ja: 'モバイルアプリのバナー',
      ru: 'баннером в мобильном приложении',
    };
    const faqAds = main.filter((entry) => entry.category === 'privacy')[1].answer;
    expect(faqAds).toContain(adMarkers[locale]);
    expect(seoContent[locale].faq.some((item) => item.answer.includes(adMarkers[locale]))).toBe(true);
  });
});
