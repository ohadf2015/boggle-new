import { describe, expect, it } from 'vitest';
import { TEASER_RAW } from '../teacherTeaserCopy.data';
import { fillTeaser, teacherTeaserCopy } from '../teacherTeaserCopy';
import { teacherTrialPageCopy, trialPageState } from '../teacherTrialPageCopy';

const LOCALES = ['en', 'he', 'es', 'sv', 'ja', 'ru'];
const NOW = Date.parse('2026-12-24T09:00:00Z');
const strings = (v: unknown): string[] => typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];

describe('teacher teaser copy', () => {
  it('exists for all six languages with the same slots', () => {
    const slots = (v: unknown) => strings(v).map((s) => (s.match(/\{\w+\}/g) ?? []).sort().join());
    for (const l of LOCALES) expect(slots(TEASER_RAW[l]), l).toEqual(slots(TEASER_RAW.en));
  });

  it('states today, the price, the first charge date and the day-before email next to the card', () => {
    const c = teacherTeaserCopy('en', NOW);
    expect(c.today).toBe('$0 today');
    expect(c.then).toBe('Then $9 a month from Dec 31');
    expect(c.card).toContain('Dec 31');
    expect(c.remindLine).toContain('Dec 30');
    expect(c.sticky).toBe('Free until Dec 31, then $9 a month');
    expect(c.cta).toContain('7');
  });

  it('leaves no slot open except the ones a round fills', () => {
    for (const l of LOCALES) {
      const { timeLeft, found, ...rest } = teacherTeaserCopy(l, NOW);
      expect(strings(rest).filter((s) => /\{\w+\}/.test(s)), l).toEqual([]);
      expect(fillTeaser(timeLeft, { n: 9 }) + fillTeaser(found, { found: 2, total: 5 })).not.toMatch(/\{/);
      expect(strings(rest).join(' '), l).toContain('$9');
    }
  });
});

describe('trial page', () => {
  it('has the date in every language and no open slot', () => {
    for (const l of LOCALES) {
      const c = teacherTrialPageCopy(l, 'D8');
      expect(c.trialTitle, l).toContain('D8');
      expect(c.cancelledBody, l).toContain('D8');
      expect(strings(c).join(' '), l).not.toMatch(/\{/);
      expect(c.amount).toBe('$9');
    }
  });

  it('only a provider plan can be charged or cancelled', () => {
    const live = { hasPro: true, source: 'polar', status: 'trialing', cancelAtPeriodEnd: false };
    expect(trialPageState(live)).toBe('trial');
    expect(trialPageState({ ...live, status: 'active' })).toBe('paid');
    expect(trialPageState({ ...live, cancelAtPeriodEnd: true })).toBe('cancelled');
    expect(trialPageState({ ...live, source: 'admin_grant' })).toBe('none');
    expect(trialPageState({ ...live, hasPro: false })).toBe('none');
  });
});
