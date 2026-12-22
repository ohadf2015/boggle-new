import { render, screen } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'he', setLanguage: vi.fn(), t: (k: string) => k, currentFlag: '🇮🇱', dir: 'rtl' }),
}));
vi.mock('@/utils/growthTracking', () => ({ trackLanguageChanged: vi.fn() }));
vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: { capture: vi.fn() } }));
vi.mock('@/lib/navigation/assignLocation', () => ({ assignLocation: vi.fn() }));

import { QuickLanguageSwitcher } from '../QuickLanguageSwitcher';

describe('QuickLanguageSwitcher trigger', () => {
  it('given compact, when rendered, then shows svg globe + chevron, no flag emoji, no title', () => {
    render(<QuickLanguageSwitcher compact />);
    const btn = screen.getByTestId('header-language-switcher');
    expect(btn.textContent).not.toContain('🇮🇱');
    expect(btn.textContent).toContain('HE');
    expect(btn.querySelector('svg.lucide-globe')).not.toBeNull();
    expect(btn.querySelector('svg.lucide-chevron-down')).not.toBeNull();
    expect(btn.hasAttribute('title')).toBe(false);
    expect(btn.getAttribute('aria-label')).toBe('settings.changeLanguage');
    expect(btn.className).toContain('inline-flex');
    expect(btn.className).toContain('gap-1.5');
  });
});
