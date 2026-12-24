import { describe, it, expect } from 'vitest';
import { LIVE_GAME_CAP_COPY_LOCALES, LIVE_GAME_CAP_PLACEMENT, LIVE_GAME_CAP_SCHOOL_SOURCE, liveGameCapCopy } from '../liveGameCapCopy';
import { PRO_OFFER_PLACEMENTS } from '../proOfferPlacements';
import { AT_CAP_CHECKOUT_PLACEMENTS } from '../../checkoutTrial';

const args = { used: 15, limit: 15, resetsAt: '2027-01-01T00:00:00.000Z' };

describe('live class games cap copy', () => {
  it('covers all six app locales', () => {
    expect([...LIVE_GAME_CAP_COPY_LOCALES].sort()).toEqual(['en', 'es', 'he', 'ja', 'ru', 'sv']);
  });

  it.each(['en', 'he', 'es', 'sv', 'ja', 'ru'])('%s fills every placeholder', (locale) => {
    const copy = liveGameCapCopy(locale, args);
    for (const [key, value] of Object.entries(copy)) {
      if (key === 'dir') continue;
      expect(value, `${locale}.${key}`).not.toMatch(/\{\w+\}/);
      expect(value.length).toBeGreaterThan(0);
    }
  });

  it('names the cap, the price, the trial length and the reset date in English', () => {
    const copy = liveGameCapCopy('en', args);
    expect(copy.title).toContain('15');
    expect(copy.ctaPaid).toContain('$9');
    expect(copy.ctaTrial).toContain('7 days');
    expect(copy.trialNote).toBe('Card needed. Nothing is charged for 7 days, then $9 a month. Cancel anytime.');
    expect(copy.body).toMatch(/Jan/);
    expect(copy.dir).toBeUndefined();
  });

  it('is right-to-left in Hebrew with numbers kept left-to-right', () => {
    const copy = liveGameCapCopy('he', { used: 12, limit: 15, resetsAt: args.resetsAt });
    expect(copy.dir).toBe('rtl');
    expect(copy.meter).toContain('\u206612\u2069');
  });

  it('never shows more games used than the cap', () => {
    expect(liveGameCapCopy('en', { used: 22, limit: 15, resetsAt: args.resetsAt }).meter).toMatch(/^15 of 15/);
  });

  it('asks for the card trial at checkout and reports to the offer twins', () => {
    expect(AT_CAP_CHECKOUT_PLACEMENTS).toContain(LIVE_GAME_CAP_PLACEMENT);
    expect(PRO_OFFER_PLACEMENTS.has(LIVE_GAME_CAP_PLACEMENT)).toBe(true);
    expect(PRO_OFFER_PLACEMENTS.has('post_game_keep_pro')).toBe(true);
    // The school link must land on the plan page, never auto-open a checkout.
    expect(PRO_OFFER_PLACEMENTS.has(LIVE_GAME_CAP_SCHOOL_SOURCE)).toBe(false);
  });
});
