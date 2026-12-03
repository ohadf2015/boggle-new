import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';

vi.mock('@/utils/growthTracking', () => ({ trackLandingCtaClick: vi.fn(), trackGrowthEvent: vi.fn() }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'he', dir: 'rtl' }),
}));
vi.mock('next/dynamic', () => ({ default: () => () => null }));

import { ModeRail } from '../ModeRail';
import { weekStrip } from '@/lib/daily/streakRewards';

const t = (key: string) => key;

function stubTouchPhone() {
  window.matchMedia = ((query: string) => ({
    matches: query.includes('pointer: coarse') || query.includes('hover: none'),
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

beforeEach(() => {
  stubTouchPhone();
  Element.prototype.animate = vi.fn(() => ({ cancel: vi.fn() }) as unknown as Animation) as unknown as Element['animate'];
});
afterEach(() => {
  delete (Element.prototype as Partial<Element>).animate;
});

describe('Home live motion on a touch phone', () => {
  it('Given motion on, Then each mode tile floats on its own beat', () => {
    render(<ModeRail lang="he" t={t} animate />);
    const tiles = within(screen.getByTestId('hp-keycaps')).getAllByRole('listitem');
    expect(tiles.every((li) => li.getAttribute('data-motion') === 'float')).toBe(true);
    const delays = new Set(tiles.map((li) => (li.firstElementChild as HTMLElement | null)?.style.animationDelay));
    expect(delays.size).toBe(tiles.length);
  });
});
