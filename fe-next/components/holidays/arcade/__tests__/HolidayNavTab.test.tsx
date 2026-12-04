// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { __resetHolidayStore } from '@/lib/holidays/holidayDom';

let pathname = '/en';
vi.mock('next/navigation', () => ({ usePathname: () => pathname }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en', t: (k: string, p: Record<string, unknown> = {}) => `${k}${Object.keys(p).length ? JSON.stringify(p) : ''}` }),
}));

import HolidayNavTab from '../HolidayNavTab';

const wear = (...classes: string[]) => {
  document.documentElement.className = classes.join(' ');
  __resetHolidayStore();
};

describe('HolidayNavTab', () => {
  afterEach(() => {
    vi.useRealTimers();
    pathname = '/en';
    wear();
  });

  it('given no holiday, then the bar has no arcade tab', () => {
    render(<HolidayNavTab />);
    expect(screen.queryByTestId('nav-holiday-arcade')).toBeNull();
  });

  it('given Hanukkah is live, then the tab opens the arcade and lights up while you are in it', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 5, 12));
    wear('holiday-hanukkah', 'holiday-live');
    pathname = '/en/holiday-arcade';
    render(<HolidayNavTab />);
    const tab = screen.getByTestId('nav-holiday-arcade');
    expect(tab.getAttribute('href')).toBe('/en/holiday-arcade');
    expect(tab.getAttribute('aria-current')).toBe('page');
    expect(tab.textContent).toContain('holiday.home.navLabel');
  });

  it('given Christmas is only announced, then the tab counts down and leads to the holiday page instead of the closed arcade', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 4, 12));
    wear('holiday-christmas', 'holiday-preview');
    render(<HolidayNavTab />);
    const tab = screen.getByTestId('nav-holiday-arcade');
    expect(tab.getAttribute('data-state')).toBe('soon');
    expect(tab.textContent).toContain('holiday.home.daysLeft{"count":9}');
    expect(tab.getAttribute('href') ?? '').not.toContain('holiday-arcade');
  });
});
