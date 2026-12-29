import { describe, expect, it } from 'vitest';
import { EDUCATION_LANDER_RE_SOURCE, readCampaignUtms } from '../landerCta';

describe('education lander CTA beacon', () => {

  it('reads campaign utms from the URL only, clipped', () => {
    expect(readCampaignUtms('?utm_source=fb&utm_medium=paid&utm_campaign=52619629920784')).toEqual({
      utm_source: 'fb',
      utm_medium: 'paid',
      utm_campaign: '52619629920784',
    });
    expect(readCampaignUtms('').utm_campaign).toBe('');
    expect(readCampaignUtms(`?utm_source=${'x'.repeat(300)}`).utm_source).toHaveLength(200);
  });

  it('keeps the path regex in one place for the inline script', () => {
    expect(new RegExp(EDUCATION_LANDER_RE_SOURCE, 'i').test('/he/education')).toBe(true);
  });
});
