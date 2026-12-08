import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

vi.mock('@/components/AutoHideHeader', () => ({ default: () => null }));
vi.mock('@/components/ads', () => ({ InlineBannerAd: () => null }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ language: 'en', t: (k: string) => k }) }));
const pathname = vi.hoisted(() => ({ current: '/' }));
vi.mock('next/navigation', () => ({ usePathname: () => pathname.current }));
const trackGrowthEvent = vi.hoisted(() => vi.fn());
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent }));

import { BlogPostLayout } from '../BlogPostLayout';

const base = { locale: 'en', backLabel: 'Back', category: 'Guide', title: 'Title', readTime: '5 min', ctas: [{ href: '/en/daily', label: 'Play' }] };

describe('Google favorites link on a blog post', () => {
  beforeEach(() => {
    trackGrowthEvent.mockClear();
    pathname.current = '/';
  });

  it('given a blog post, when rendered, then links to Google favorites for the site in a new tab', () => {
    pathname.current = '/en/blog/boggle-vs-wordle';
    render(
      <BlogPostLayout {...base}>
        <p>Body</p>
      </BlogPostLayout>,
    );
    const link = screen.getByRole('link', { name: /blog\.addToGoogleFavorites/ });
    expect(link.getAttribute('href')).toBe('https://www.google.com/preferences/favorites?q=lexiclash.live');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link.textContent).toContain('common.opensInNewTab');
    expect(link.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('given a blog post, when the link is clicked, then a favorites click event is tracked', () => {
    pathname.current = '/he/blog/milat-hayom-habit';
    render(
      <BlogPostLayout {...base} locale="he">
        <p>Body</p>
      </BlogPostLayout>,
    );
    const link = screen.getByRole('link', { name: /blog\.addToGoogleFavorites/ });
    // Stop happy-dom from opening the tab (a real fetch to google.com); React's handler still runs.
    link.addEventListener('click', (e) => e.preventDefault());
    fireEvent.click(link);
    expect(trackGrowthEvent).toHaveBeenCalledWith('blog_favorites_click', { slug: 'milat-hayom-habit', locale: 'he' });
  });

  it('given a page that is not a blog post, when rendered, then shows no favorites link', () => {
    render(
      <BlogPostLayout {...base} backHref="/en/guides">
        <p>Body</p>
      </BlogPostLayout>,
    );
    expect(screen.queryByRole('link', { name: /blog\.addToGoogleFavorites/ })).toBeNull();
  });
});
