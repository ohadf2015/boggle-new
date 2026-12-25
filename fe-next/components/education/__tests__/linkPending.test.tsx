import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

vi.mock('next/link', () => ({
  default: ({ children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => <a {...rest}>{children}</a>,
  useLinkStatus: () => ({ pending: true }),
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en', t: (k: string) => k, dir: 'ltr' }),
}));

import { NoAccountCta } from '../NoAccountCta';
import { LandingFinalCta } from '../landing/LandingFinalCta';

describe('education buttons while the next page loads', () => {
  it.each([
    ['play without an account', <NoAccountCta key="a" locale="en" />],
    ['the closing start button', <LandingFinalCta key="b" />],
  ])('%s shows the loader', (_name, el) => {
    render(el);
    const marked = screen.getAllByRole('link').filter((a) => a.querySelector('[data-link-pending]'));
    expect(marked.length).toBeGreaterThan(0);
    expect(marked[0].className).toContain('has-data-link-pending:pointer-events-none');
  });
});
