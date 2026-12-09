/**
 * /en/ai-info may only repeat what LexiClash's own English pages already say.
 * Every quote must appear verbatim in the content its source page renders.
 * Named *.guard.test.ts because it reads a page file: PR CI runs it.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  AI_INFO_FACTS,
  AI_INFO_GROUPS,
  AI_INFO_ORG_ID,
  AI_INFO_SITE,
  AI_INFO_URL,
  aiInfoSections,
  buildAiInfoJsonLd,
} from '../facts';
import { contentByLocale as aboutContent } from '../../../../app/[locale]/about/content';
import { getHowToPlayContent } from '../../../../app/[locale]/how-to-play/content';
import { educationSeoContent } from '../../../../app/[locale]/education/seoContent';
import { contentByLocale as termsContent } from '../../../../app/[locale]/legal/terms/content';
import { en as privacyEn } from '../../../../app/[locale]/legal/privacy/content/en';

const APP = resolve(__dirname, '../../../../app/[locale]');

/** Every string value inside a content object. */
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
}

/** What each cited English page renders, keyed by its URL path. */
const PAGE_TEXT: Record<string, string[]> = {
  // The about page's visible intro card is written inline in page.tsx.
  '/en/about': [readFileSync(resolve(APP, 'about/page.tsx'), 'utf8'), ...strings(aboutContent.en)],
  '/en/how-to-play': strings(getHowToPlayContent('en')),
  '/en/education': strings(educationSeoContent.en),
  '/en/legal/terms': strings(termsContent.en),
  '/en/legal/privacy': strings(privacyEn),
};

describe('AI info facts', () => {
  it.each(AI_INFO_FACTS.map((f) => [f.id, f] as const))('%s is quoted verbatim from its source page', (_id, fact) => {
    const path = fact.source.slice(AI_INFO_SITE.length);
    const text = PAGE_TEXT[path];
    expect(text, `no page text registered for ${path}`).toBeDefined();
    expect(text.some((s) => s.includes(fact.quote)), `"${fact.quote}" not found on ${path}`).toBe(true);
  });

  it('cites absolute English page URLs, never comparison pages', () => {
    for (const fact of AI_INFO_FACTS) {
      expect(fact.source).toMatch(/^https:\/\/www\.lexiclash\.live\/en\/[a-z0-9/-]+$/);
      expect(fact.source).not.toMatch(/-vs-|contra|neged|alternative/);
    }
  });

  it('has unique ids, known groups and no empty fields', () => {
    const ids = AI_INFO_FACTS.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    const groups = new Set<string>(AI_INFO_GROUPS.map((g) => g.id));
    for (const fact of AI_INFO_FACTS) {
      expect(fact.id).toMatch(/^[a-z0-9-]+$/);
      expect(groups.has(fact.group)).toBe(true);
      for (const field of [fact.label, fact.value, fact.quote]) expect(field.trim()).not.toBe('');
    }
    expect(AI_INFO_FACTS.length).toBeGreaterThanOrEqual(6);
    expect(AI_INFO_FACTS.length).toBeLessThanOrEqual(15);
  });

  it('shows only groups that have facts, and every fact once', () => {
    const sections = aiInfoSections();
    expect(sections.every((s) => s.facts.length > 0)).toBe(true);
    expect(sections.flatMap((s) => s.facts)).toHaveLength(AI_INFO_FACTS.length);
  });

  it('builds JSON-LD with one Claim per fact', () => {
    const doc = buildAiInfoJsonLd();
    const [org, page] = doc['@graph'] as [Record<string, unknown>, Record<string, unknown>];
    expect(org).toMatchObject({ '@type': 'Organization', '@id': AI_INFO_ORG_ID, name: 'LexiClash' });
    expect(page).toMatchObject({ '@type': 'WebPage', '@id': `${AI_INFO_URL}#entity-map`, url: AI_INFO_URL });
    const claims = page.hasPart as Array<{ '@id': string; text: string; appearance: unknown }>;
    expect(claims).toHaveLength(AI_INFO_FACTS.length);
    AI_INFO_FACTS.forEach((fact, i) => {
      expect(claims[i]['@id']).toBe(`${AI_INFO_URL}#${fact.id}`);
      expect(claims[i].text).toBe(fact.value);
      expect(claims[i].appearance).toEqual({
        '@type': 'Quotation',
        text: fact.quote,
        isPartOf: { '@type': 'WebPage', url: fact.source },
      });
    });
  });
});
