import { describe, it, expect, vi, afterEach } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

const pro = vi.hoisted(() => ({ value: { hasPro: false, known: true, loading: false } }));

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'he' }) }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'u1' }, profile: { user_role: 'teacher' } }) }));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => pro.value }));
vi.mock('@/lib/education/motion/useEduReducedMotion', () => ({ useEduReducedMotion: () => true }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));

import { pickSupply, supplyRegion } from '@/lib/education/teacherSupplies';
import { HomeSupplyLinks } from '../HomeSupplyLinks';

const product = (over: Record<string, unknown>) => ({
  price: 4.39,
  currency: 'ILS',
  rating: 98,
  totalOrders: 100,
  imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/a.png',
  url: 'https://www.tryshopli.com/il/product/1?utm_source=shopli-agent&utm_medium=api',
  ...over,
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('supplyRegion', () => {
  it('maps each supported UI locale to its Shopli region and hides the rest', () => {
    expect(['en', 'he', 'es', 'ru', 'fr', 'de', 'it'].map(supplyRegion)).toEqual(['us', 'il', 'es', 'ru', 'fr', 'de', 'it']);
    expect(supplyRegion('sv')).toBeNull();
  });
});

describe('pickSupply', () => {
  it('takes the most-ordered product rated 90+ in the region currency and retags the link', () => {
    const card = pickSupply('timer', [
      product({ totalOrders: 900, rating: 85 }),
      product({ totalOrders: 800, currency: 'USD' }),
      product({ totalOrders: 300, url: 'https://www.tryshopli.com/il/product/2?utm_source=shopli-agent&utm_medium=api' }),
      product({ totalOrders: 200 }),
    ], 'ILS');
    expect(card?.orders).toBe(300);
    expect(card?.href).toBe('https://www.tryshopli.com/il/product/2?utm_source=lexiclash&utm_medium=teacher_home&utm_campaign=supplies');
  });
});

describe('<HomeSupplyLinks>', () => {
  it('renders sponsored product cards for a free teacher', async () => {
    pro.value = { hasPro: false, known: true, loading: false };
    const card = pickSupply('timer', [product({})], 'ILS');
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ cards: [card] }) })));
    render(<HomeSupplyLinks />);
    const link = await screen.findByRole('link');
    expect(link).toHaveAttribute('rel', 'sponsored noopener');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('renders nothing and fetches nothing for a Teacher Pro teacher', () => {
    pro.value = { hasPro: true, known: true, loading: false };
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const { container } = render(<HomeSupplyLinks />);
    expect(container).toBeEmptyDOMElement();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
