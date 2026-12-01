import { describe, it, expect } from 'vitest';
import { loadTranslation } from '@/translations/loadTranslation';
import { splitLead } from '@/components/landing/splitLead';

type WheelLanding = {
  hero: { subtitle: string; description: string };
  faq: { items: Array<{ q: string; a: string }> };
};

async function enLanding(): Promise<WheelLanding> {
  const t = (await loadTranslation('en')) as { dailyWordWheelLanding: WheelLanding };
  return t.dailyWordWheelLanding;
}

describe('/en/daily-word-wheel answers "word wheel for today" searches', () => {
  it('Given the hero, When it renders, Then the eyebrow says this is today\'s wheel', async () => {
    const { hero } = await enLanding();
    expect(hero.subtitle.toLowerCase()).toContain('today');
  });

  it('Given the hero text, When it is read, Then it says the wheel is separate from the Daily Express puzzle', async () => {
    const { hero } = await enLanding();
    const [, more] = splitLead(hero.description);
    expect(more).toMatch(/Daily Express/);
  });

  it('Given the FAQ, When a visitor asks about friends or answers, Then both have an answer', async () => {
    const { faq } = await enLanding();
    const text = faq.items.map((item) => `${item.q} ${item.a}`).join('\n').toLowerCase();
    expect(text).toMatch(/friends tab/);
    expect(text).toMatch(/answers/);
  });
});
