import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { BED_SRC, CUES, createVoiceLimiter, cuesForEvent, jitterRate, MAX_VOICES, pickVariant, resolveCue } from '../tdSfxPlan';

const pub = path.resolve(__dirname, '../../../public');

describe('tdSfxPlan', () => {
  it('Given every cue and the bed, then each file exists', () => {
    for (const src of [...Object.values(CUES).flatMap((c) => c.files), ...BED_SRC]) expect(existsSync(pub + src), src).toBe(true);
  });

  it('Given tower events, then each tower has its own fire (2+ variants) and impact', () => {
    for (const tower of ['arrow', 'cannon', 'frost', 'mage'] as const) {
      const [fire] = cuesForEvent({ type: 'fire', tower, tier: 1, pad: 0, projectile: 1 });
      expect(CUES[fire!].files.length).toBeGreaterThanOrEqual(2);
    }
    const hits = (['arrow', 'cannon', 'frost', 'mage'] as const).map((tower) => cuesForEvent({ type: 'hit', tower, x: 0, y: 0, splash: 0 })[0]);
    expect(new Set(hits).size).toBe(4);
  });

  it('Given damage, then only a blocked one clashes', () => {
    const base = { type: 'damage', enemy: 1, amount: 1, x: 0, y: 0 } as const;
    expect(cuesForEvent({ ...base, blocked: true })).toEqual(['clash']);
    expect(cuesForEvent({ ...base, blocked: false })).toEqual([]);
  });

  it('Given a full meter or a reinforcement, then no slow-motion whoosh plays: the word card owns those', () => {
    expect(cuesForEvent({ type: 'meterFull' })).toEqual(['combo']);
    expect(cuesForEvent({ type: 'freeze' })).toEqual(['freeze']);
    for (const e of [{ type: 'meteorFalling', x: 0, y: 0, seconds: 1 }, { type: 'knights', x: 0, y: 0 }, { type: 'goldDrop', amount: 1 }] as const) {
      expect(cuesForEvent(e)).not.toContain('slowOut');
    }
  });

  it('Given a hone, then it rings like an upgrade', () => {
    expect(cuesForEvent({ type: 'hone', pad: 0, rank: 1 })).toEqual(['upgrade']);
  });

  it('Given the newer events, then each has a cue', () => {
    expect(cuesForEvent({ type: 'bossAbility', ability: 'stomp', x: 0, y: 0, pads: [] })).toEqual(['bossAbility']);
    expect(cuesForEvent({ type: 'squadUp', pad: 0, x: 0, y: 0 })).toEqual(['knights']);
    expect(cuesForEvent({ type: 'wardBreak', enemy: 1, word: 0, x: 0, y: 0 })).toEqual(['hitFrost']);
    expect(cuesForEvent({ type: 'breach', kind: 'grunt' })).toEqual(['leak']);
  });

  it('Given the legacy names the game still calls, then they resolve to TD cues', () => {
    const legacy = ['coinCollect', 'buttonClick', 'tileAppear', 'upgradePurchase', 'coinCascade', 'drillStart', 'wordAccepted', 'wordRejected'] as const;
    expect(legacy.map(resolveCue)).toEqual(['coin', 'tap', 'build', 'upgrade', 'coin', 'tap', 'success', 'fail']);
    expect(resolveCue('bossAbility')).toBe('bossAbility');
  });

  it('Given repeated picks, then a variant never plays twice running', () => {
    expect(pickVariant(['a', 'b', 'c'], 'a', () => 0)).toBe('b');
    expect(pickVariant(['a'], 'a', () => 0.9)).toBe('a');
  });

  it('Given jitter, then rate stays within the spread', () => {
    expect(jitterRate(0.08, () => 0)).toBeCloseTo(0.92);
    expect(jitterRate(0.08, () => 1)).toBeCloseTo(1.08);
    expect(jitterRate(0, () => 1)).toBe(1);
  });

  it('Given a dense wave, then gaps, per-cue and global caps drop new voices', () => {
    const v = createVoiceLimiter();
    expect(v.admit('fireArrow', 0)).toBe(true);
    expect(v.admit('fireArrow', 10)).toBe(false);
    expect(v.admit('fireArrow', 200)).toBe(true);
    expect(v.admit('fireArrow', 300)).toBe(false);
    const busy = createVoiceLimiter();
    const filler = ['fireArrow', 'fireCannon', 'fireFrost', 'fireMage', 'hitArrow', 'blast', 'hitFrost', 'hitMage', 'death', 'coin'] as const;
    expect(filler.filter((c) => busy.admit(c, 0))).toHaveLength(MAX_VOICES);
    expect(busy.admit('win', 0)).toBe(true);
    expect(busy.admit('tap', 5000)).toBe(true);
  });
});

it('gives every boss kill a heavier sound than a normal kill', () => {
  for (const kind of ['king', 'golem', 'witch', 'tunneler'] as const) {
    expect(cuesForEvent({ type: 'kill', enemy: 1, kind, gold: 0, x: 0, y: 0 })).toEqual(['death', 'blast']);
  }
  expect(cuesForEvent({ type: 'kill', enemy: 1, kind: 'grunt', gold: 0, x: 0, y: 0 })).toEqual(['death']);
});
