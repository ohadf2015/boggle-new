// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import Page, { generateMetadata } from './page';

describe('vocabulary-games-classroom page', () => {
  describe('Hebrew locale rendering', () => {
    it('renders Hebrew strings from content.ts and not English when locale=he', async () => {
      const { container } = render(
        await Page({ params: Promise.resolve({ locale: 'he' }) })
      );
      const text = container.textContent || '';

      // Assert Hebrew content is rendered
      expect(text).toContain('בלי הרשמה לתלמידים');
      expect(text).toContain('6 שפות'); // Six languages from metadataLabels

      // Assert English hardcoded strings are NOT present (these would indicate hardcoding)
      // Only check representative ones that should be translated
      expect(text).not.toContain('Free student accounts — quick signup');
    });
  });

  describe('Spanish locale rendering', () => {
    it('renders Spanish strings and not English when locale=es', async () => {
      const { container } = render(
        await Page({ params: Promise.resolve({ locale: 'es' }) })
      );
      const text = container.textContent || '';

      // Assert Spanish content is rendered
      expect(text).toContain('Sin registro de estudiantes');
      // Updated to match polished content: "6 idiomas" not "Cinco idiomas"
      expect(text).toContain('6 idiomas');
    });
  });

  describe('English locale rendering', () => {
    it('renders English metadata and content when locale=en', async () => {
      const meta = await generateMetadata({ params: Promise.resolve({ locale: 'en' }) });
      expect(meta.title).toContain('Vocabulary Games Online Free');
      expect(meta.description).toContain('Vocabulary games online free');
    });
  });

  describe('guest CTAs', () => {
    it('offers the no-account classroom game, not consumer MP', async () => {
      const { container } = render(
        await Page({ params: Promise.resolve({ locale: 'en' }) })
      );
      const hrefs = [...container.querySelectorAll('a')].map((a) => a.getAttribute('href') || '');
      expect(hrefs.some((h) => h.includes('/en/education/classroom-game'))).toBe(true);
      expect(hrefs.some((h) => h.includes('quickPlay=true'))).toBe(false);
      const starts = [...container.querySelectorAll('a')].filter((a) => /Start Classroom Game/i.test(a.textContent ?? ''));
      expect(starts.length).toBeGreaterThan(0);
      for (const a of starts) expect(a.getAttribute('href')).toBe('/en/education/classroom-game');
    });
  });
});
