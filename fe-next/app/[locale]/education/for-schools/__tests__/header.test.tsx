import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { he } from '@/translations/he.js';

const resolve = (key: string) =>
  key.split('.').reduce<unknown>((n, p) => (n as Record<string, unknown> | undefined)?.[p], he);

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => String(resolve(k) ?? k), language: 'he' }),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ isAuthenticated: false }) }));
vi.mock('@/components/QuickLanguageSwitcher', () => ({
  QuickLanguageSwitcher: () => <div data-testid="lang-switcher" />,
}));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));
vi.mock('@/components/landing/education/ForSchoolsLead', () => ({ ForSchoolsLead: () => null }));
vi.mock('@/components/education/SendToPrincipal', () => ({ SendToPrincipal: () => null }));

import Page from '../page';

describe('/he/education/for-schools header', () => {
  beforeEach(async () => {
    render(await Page({ params: Promise.resolve({ locale: 'he' }) }));
  });

  it('shows the same education header as /education, /education/access and /teacher/upgrade', () => {
    const home = screen.getByTestId('landing-header-home');
    expect(home).toHaveAttribute('href', '/he/education');
    const header = within(home.closest('header')!);
    expect(header.getByTestId('lang-switcher')).toBeInTheDocument();
    expect(header.getByRole('link', { name: 'למשחק' })).toHaveAttribute('href', '/he');
    expect(header.getByRole('link', { name: 'מחירים' })).toHaveAttribute('href', '/he/teacher/upgrade');
    expect(header.getByRole('link', { name: 'לבתי ספר ומחוזות' })).toHaveAttribute('href', '/he/education/for-schools');
    expect(header.getByRole('button', { name: 'התחברות' })).toBeInTheDocument();
  });

  it('no longer renders the marketing logo that left education for /he', () => {
    expect(screen.queryByRole('link', { name: 'LexiClash' })).toBeNull();
  });
});
