/**
 * Cookieless aggregate click for education landers.
 *
 * Same legal footing as page_cold_start: no consent gate, no cookie, no stored
 * person id. The distinct_id is a throwaway per click so PostHog will accept
 * the capture without stitching a profile.
 */

/** Locale prefix optional. Matches /education and /he/education/.... */
export const EDUCATION_LANDER_RE_SOURCE = '^\\/(?:[a-z]{2}\\/)?education(?:\\/|$)';

function clip(value: string | null): string {
  return (value || '').trim().slice(0, 200);
}

export function readCampaignUtms(search: string): {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
} {
  const raw = search.startsWith('?') ? search.slice(1) : search;
  const q = new URLSearchParams(raw);
  return {
    utm_source: clip(q.get('utm_source')),
    utm_medium: clip(q.get('utm_medium')),
    utm_campaign: clip(q.get('utm_campaign')),
  };
}
