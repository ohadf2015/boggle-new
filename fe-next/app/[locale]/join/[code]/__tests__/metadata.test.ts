/**
 * The join link is the thing teachers actually send.
 *
 * `/join/[code]` is pasted into a class WhatsApp group, an LMS post, or an
 * email, and each of those renders the title and description we hand it. Every
 * other locale-aware page in this funnel — including the `/join` sibling right
 * next door — carries a per-locale map; this one answered in English to a
 * Hebrew class. The page is `noindex`, so this is not an SEO question: it is
 * what thirty students see on the unfurl before they tap.
 */
import { describe, it, expect, vi } from 'vitest';

vi.mock('../PageClient', () => ({ default: () => null }));

import { generateMetadata } from '../page';

const meta = (locale: string, code = 'AB3K9Z') =>
  generateMetadata({ params: Promise.resolve({ locale, code }) });

describe('/join/[code] metadata', () => {
  it('speaks Hebrew to a Hebrew class', async () => {
    const m = await meta('he');
    expect(m.title).toContain('הצטרפות');
    expect(String(m.description)).toMatch(/[֐-׿]/);
  });

  it('speaks Spanish, Swedish, Japanese and Russian too', async () => {
    expect(String((await meta('es')).title)).toContain('Unirse');
    expect(String((await meta('sv')).title)).toContain('Gå med');
    expect(String((await meta('ja')).title)).toContain('参加');
    expect(String((await meta('ru')).title)).toContain('Присоединиться');
  });

  it.each(['en', 'he', 'sv', 'ja', 'es', 'ru'])('%s: the shared titles show the code a student checks, the tab title does not', async (locale) => {
    const m = await meta(locale);
    expect(String(m.openGraph?.title)).toContain('AB3K9Z');
    expect(String(m.twitter?.title)).toContain('AB3K9Z');
    expect(String(m.title)).toMatch(/\S \| LexiClash$/);
    expect(String(m.title)).not.toContain('AB3K9Z');
  });

  it('does not hand its address to the next page', async () => {
    expect((await meta('en')).referrer).toBe('no-referrer');
  });

  it('falls back to English for a locale we do not ship', async () => {
    const m = await meta('pt');
    expect(String(m.title)).toContain('Join');
    expect(String(m.openGraph?.title)).toContain('AB3K9Z');
  });

  it('keeps the og image and the noindex — a join link is not a landing page', async () => {
    const m = await meta('he');
    expect(m.openGraph?.images).toBeTruthy();
    expect(m.robots).toMatchObject({ index: false });
  });

  it('uses the English og image for Russian, which has none of its own', async () => {
    const m = await meta('ru');
    const images = m.openGraph?.images as Array<{ url: string }>;
    expect(images[0].url).toContain('og-image-en');
  });
});
