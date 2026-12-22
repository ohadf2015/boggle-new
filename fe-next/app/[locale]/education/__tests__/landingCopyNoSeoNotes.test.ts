import { describe, expect, it } from 'vitest';
import { en } from '@/translations/en.js';
import { he } from '@/translations/he.js';
import { sv } from '@/translations/sv.js';
import { ja } from '@/translations/ja.js';
import { es } from '@/translations/es.js';
import { ru } from '@/translations/ru.js';

// Internal notes ("same shape as the ESL page that already ranks") once shipped as public copy.
const SEO_NOTE =
  /already ranks|landing page|traffic|posiciona|tráfico|rankar|trafik|検索で届|流入|ранжир|трафик|דפי נחיתה|תנועה/i;

describe('/education landing copy carries no internal SEO notes', () => {
  for (const [locale, dict] of Object.entries({ en, he, sv, ja, es, ru })) {
    it(locale, () => {
      const { learner, guides, moments } = (dict as unknown as { eg6Land: Record<string, unknown> }).eg6Land;
      for (const block of [learner, guides, moments]) {
        expect(block).toBeDefined();
        expect(JSON.stringify(block)).not.toMatch(SEO_NOTE);
      }
    });
  }
});
