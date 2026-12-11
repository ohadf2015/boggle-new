import { describe, it, expect, vi, afterEach } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

const pro = vi.hoisted(() => ({ value: { hasPro: false, known: true, loading: false } }));

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'he' }) }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'u1' }, profile: { user_role: 'teacher' } }) }));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => pro.value }));
vi.mock('@/lib/education/motion/useEduReducedMotion', () => ({ useEduReducedMotion: () => true }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));

import { toSupplyCard, supplyRegion } from '@/lib/education/teacherSupplies';
import { HomeSupplyLinks } from '../HomeSupplyLinks';

const slotCard = (over: Record<string, unknown>) => ({
  topic: 'timer',
  productId: '1005001',
  price: 4.39,
  currency: 'ILS',
  rating: 98,
  orders: 300,
  imageUrl: 'https://ae-pic-a1.aliexpress-media.com/kf/a.png',
  href: 'https://www.tryshopli.com/api/slots/go?s=lexiclash_teacher&t=timer&p=1005001&r=il',
  seen: 'https://www.tryshopli.com/api/slots/seen?s=lexiclash_teacher&t=timer&p=1005001&r=il',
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

describe('toSupplyCard', () => {
  it('keeps a Shopli slot card rated 90+ in the region currency with its click and view counters', () => {
    const card = toSupplyCard(slotCard({}), 'ILS');
    expect(card).toMatchObject({ topic: 'timer', productId: '1005001', orders: 300 });
    expect(card?.href).toBe('https://www.tryshopli.com/api/slots/go?s=lexiclash_teacher&t=timer&p=1005001&r=il');
  });

  it('drops other currencies, low ratings, unknown topics and links that are not Shopli counters', () => {
    expect(toSupplyCard(slotCard({ currency: 'USD' }), 'ILS')).toBeNull();
    expect(toSupplyCard(slotCard({ rating: 85 }), 'ILS')).toBeNull();
    expect(toSupplyCard(slotCard({ topic: 'stylus' }), 'ILS')).toBeNull();
    expect(toSupplyCard(slotCard({ href: 'https://www.tryshopli.com/il/product/1' }), 'ILS')).toBeNull();
    expect(toSupplyCard(slotCard({ seen: 'https://evil.example/api/slots/seen' }), 'ILS')).toBeNull();
  });
});

describe('<HomeSupplyLinks>', () => {
  it('renders sponsored product cards for a free teacher', async () => {
    pro.value = { hasPro: false, known: true, loading: false };
    const card = toSupplyCard(slotCard({}), 'ILS');
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ cards: [card] }) })));
    render(<HomeSupplyLinks />);
    const link = await screen.findByRole('link');
    expect(link).toHaveAttribute('rel', 'sponsored noopener');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('href', card?.href);
    expect(link.querySelector('img[width="1"]')).toHaveAttribute('src', card?.seen);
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
