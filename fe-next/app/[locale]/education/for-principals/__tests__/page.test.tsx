import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { generateMetadata } from '../page';
import { getPrincipalContent } from '../content';
import { principalSourceFromSearch, PrincipalViewTracker } from '@/components/landing/education/PrincipalPageClient';

const viewed = vi.fn();
vi.mock('@/lib/education/proFunnelTelemetry', async (orig) => ({
  ...(await orig<object>()),
  trackPrincipalPageViewed: (...a: unknown[]) => viewed(...a),
}));

const meta = (locale: string) => generateMetadata({ params: Promise.resolve({ locale }) });

describe('/education/for-principals', () => {
  it('is indexed with a www.lexiclash.live canonical in en and he', async () => {
    const m = await meta('en');
    expect(m.alternates?.canonical).toBe('https://www.lexiclash.live/en/education/for-principals');
    expect(m.robots).toMatchObject({ index: true });
    expect((await meta('he')).alternates?.canonical).toBe('https://www.lexiclash.live/he/education/for-principals');
    expect(JSON.stringify(m)).not.toContain('lexiclash.com');
  });

  it('noindexes other locales and canonicalises them to /en', async () => {
    const m = await meta('sv');
    expect(m.robots).toMatchObject({ index: false });
    expect(m.alternates?.canonical).toBe('https://www.lexiclash.live/en/education/for-principals');
  });

  it('states the school price, the 5-teacher figure and invoice/PO', () => {
    for (const l of ['en', 'he']) {
      const c = getPrincipalContent(l);
      const blob = JSON.stringify(c);
      expect(blob).toContain('$49');
      expect(blob).toContain('$245');
    }
    expect(getPrincipalContent('en').heroLead).toMatch(/invoice or purchase order/);
  });
});

describe('principal page source tracking', () => {
  beforeEach(() => viewed.mockReset());

  it('reads src, utm and the requester from the share link', () => {
    expect(principalSourceFromSearch('?src=teacher_upgrade&utm_source=teacher_share&utm_campaign=send_to_principal&for=Ms%20Rivera')).toEqual({
      source: 'teacher_upgrade', utmSource: 'teacher_share', utmCampaign: 'send_to_principal', name: 'Ms Rivera',
    });
    expect(principalSourceFromSearch('').source).toBe('direct');
    expect(principalSourceFromSearch('?utm_source=x').source).toBe('utm');
    expect(principalSourceFromSearch('?for=evil.com').name).toBe('');
  });

  it('fires principal_page_viewed once and names the teacher', () => {
    window.history.pushState({}, '', '/en/education/for-principals?src=for_schools&for=Dana');
    render(<PrincipalViewTracker locale="en" sharedBy="{name} shared this page with you." />);
    expect(viewed).toHaveBeenCalledTimes(1);
    expect(viewed).toHaveBeenCalledWith(expect.objectContaining({ source: 'for_schools', hasRequester: true }));
    expect(screen.getByTestId('principal-shared-by').textContent).toBe('Dana shared this page with you.');
  });
});
