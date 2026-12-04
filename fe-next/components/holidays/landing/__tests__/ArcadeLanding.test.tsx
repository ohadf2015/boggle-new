import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { arcadeLandingBySlug } from '@/lib/holidays/arcadeLanding';
import ArcadeLanding from '../ArcadeLanding';

const at = (iso: string) => new Date(`${iso}T15:00:00Z`);
const ld = (c: HTMLElement) => JSON.parse(c.querySelector('script[type="application/ld+json"]')!.textContent!);

describe('ArcadeLanding', () => {
  it('Given Hanukkah night 1, When the he kids page renders, Then it is RTL and the CTA opens the first game straight away', () => {
    const { container } = render(<ArcadeLanding page={arcadeLandingBySlug('mischakei-chanuka-lyeladim')} now={at('2026-12-04')} />);
    expect(container.querySelector('main')?.getAttribute('dir')).toBe('rtl');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('משחקי חנוכה לילדים, בחינם ובלי להוריד כלום');
    expect(screen.getByTestId('arcade-landing-status').dataset.phase).toBe('live');
    expect(screen.getByTestId('arcade-landing-cta').getAttribute('href')).toBe('/he/holiday-arcade?holiday=hanukkah&g=spin');
    expect(screen.getByTestId('arcade-landing-tv').getAttribute('href')).toBe('/he/holiday-arcade?holiday=hanukkah&g=catch&mode=tv');
    const catchCard = screen.getByTestId('arcade-landing-game-catch');
    expect(catchCard.querySelector('a')?.getAttribute('href')).toBe('/he/holiday-arcade?holiday=hanukkah&g=catch');
  });

  it('Given Christmas preview (Dec 4), When the en Christmas kids page renders, Then no link points at the closed arcade', () => {
    const { container } = render(<ArcadeLanding page={arcadeLandingBySlug('christmas-games-for-kids')} now={at('2026-12-04')} />);
    expect(screen.getByTestId('arcade-landing-status').dataset.phase).toBe('preview');
    expect(screen.getByTestId('arcade-landing-status').textContent).toContain('December 13, 2026');
    expect(screen.getByTestId('arcade-landing-cta').getAttribute('href')).toBe('/en/multiplayer');
    expect(container.querySelectorAll('a[href*="holiday-arcade"]')).toHaveLength(0);
  });

  it('Given Dec 4, When the en classroom page renders, Then it leads with the live Hanukkah big-screen game and lists Christmas as coming', () => {
    const { container } = render(<ArcadeLanding page={arcadeLandingBySlug('holiday-classroom-games')} now={at('2026-12-04')} />);
    expect(screen.getByTestId('arcade-landing-cta').getAttribute('href')).toBe('/en/holiday-arcade?holiday=hanukkah&g=catch&mode=tv');
    expect(screen.queryByTestId('arcade-landing-tv')).toBeNull();
    expect(screen.getByTestId('arcade-landing-game-splat').querySelector('a')).toBeNull();
    const graph = ld(container)['@graph'];
    const list = graph.find((n: { '@type': string }) => n['@type'] === 'ItemList');
    expect(list.itemListElement).toHaveLength(6);
    expect(graph.find((n: { '@type': string }) => n['@type'] === 'WebPage').audience.educationalRole).toBe('teacher');
  });

  it('Given Dec 15, When the en Christmas kids page renders, Then the CTA opens the first game and the FAQ dates match', () => {
    const { container } = render(<ArcadeLanding page={arcadeLandingBySlug('christmas-games-for-kids')} now={at('2026-12-15')} />);
    expect(screen.getByTestId('arcade-landing-cta').getAttribute('href')).toBe('/en/holiday-arcade?holiday=christmas&g=splat');
    const faq = ld(container)['@graph'].find((n: { '@type': string }) => n['@type'] === 'FAQPage');
    const when = faq.mainEntity.find((q: { name: string }) => q.name === 'When can we play the Christmas games?');
    expect(when.acceptedAnswer.text).toContain('December 13, 2026');
  });

  it('Given July 2027, When the he classroom page renders, Then it falls back to the classroom word game', () => {
    render(<ArcadeLanding page={arcadeLandingBySlug('mischakei-chanuka-lakita')} now={at('2027-07-01')} />);
    expect(screen.getByTestId('arcade-landing-cta').getAttribute('href')).toBe('/he/education/classroom-game');
    expect(screen.getByTestId('arcade-landing-status').textContent).toContain('2027');
  });
});
