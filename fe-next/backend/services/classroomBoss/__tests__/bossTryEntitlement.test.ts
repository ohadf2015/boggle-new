import { describe, it, expect, vi } from 'vitest';
import { resolveBossGrant } from '../bossEntitlement';

vi.mock('../../../utils/logger', () => ({ default: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() } }));

const FUTURE = new Date(Date.now() + 30 * 86_400_000).toISOString();
const proRow = { tier: 'pro', status: 'active', source: 'polar', current_period_end: FUTURE };
const free = () => vi.fn().mockResolvedValue({ row: null });
const noTrial = async () => false;
const unused = () => vi.fn().mockResolvedValue({ used: false });

describe('resolveBossGrant (one free try per locked boss)', () => {
  it('given a free teacher who asks to try a boss she never tried, then the room gets that boss as a free try', async () => {
    const tryUsed = unused();
    expect(await resolveBossGrant('t1', 'msGrammar', true, { lookup: free(), accessTrial: noTrial, tryUsed })).toEqual({ bossId: 'msGrammar', freeTry: true });
    expect(tryUsed).toHaveBeenCalledWith('t1', 'msGrammar');
  });

  it('given a free teacher whose try of that boss is used, then the room falls back to the free boss', async () => {
    const tryUsed = vi.fn().mockResolvedValue({ used: true });
    expect(await resolveBossGrant('t1', 'msGrammar', true, { lookup: free(), accessTrial: noTrial, tryUsed })).toEqual({ bossId: 'lexiconDragon', freeTry: false });
  });

  it('refuses a free teacher a locked boss she did not ask to try, without reading her tries', async () => {
    const tryUsed = unused();
    expect(await resolveBossGrant('t1', 'msGrammar', false, { lookup: free(), accessTrial: noTrial, tryUsed })).toEqual({ bossId: 'lexiconDragon', freeTry: false });
    expect(tryUsed).not.toHaveBeenCalled();
  });

  it('given the try lookup fails or throws, then it fails closed to the free boss', async () => {
    const errored = vi.fn().mockResolvedValue({ used: false, error: 'timeout' });
    expect(await resolveBossGrant('t1', 'msGrammar', true, { lookup: free(), accessTrial: noTrial, tryUsed: errored })).toEqual({ bossId: 'lexiconDragon', freeTry: false });
    const threw = vi.fn().mockRejectedValue(new Error('db down'));
    expect(await resolveBossGrant('t1', 'msGrammar', true, { lookup: free(), accessTrial: noTrial, tryUsed: threw })).toEqual({ bossId: 'lexiconDragon', freeTry: false });
  });

  it('given the Pro lookup fails, then a requested try is not granted either', async () => {
    const tryUsed = unused();
    const errored = vi.fn().mockResolvedValue({ row: null, error: 'timeout' });
    expect(await resolveBossGrant('t1', 'msGrammar', true, { lookup: errored, accessTrial: noTrial, tryUsed })).toEqual({ bossId: 'lexiconDragon', freeTry: false });
    expect(tryUsed).not.toHaveBeenCalled();
  });

  it('given a Pro teacher, then any boss is kept and no try is spent', async () => {
    const tryUsed = unused();
    const lookup = vi.fn().mockResolvedValue({ row: proRow });
    expect(await resolveBossGrant('t1', 'msGrammar', true, { lookup, accessTrial: noTrial, tryUsed })).toEqual({ bossId: 'msGrammar', freeTry: false });
    expect(tryUsed).not.toHaveBeenCalled();
  });

  it('given a teacher in a live access trial, then any boss is kept and no try is spent', async () => {
    const tryUsed = unused();
    expect(await resolveBossGrant('t1', 'spellingBee', false, { lookup: free(), accessTrial: async () => true, tryUsed })).toEqual({ bossId: 'spellingBee', freeTry: false });
    expect(tryUsed).not.toHaveBeenCalled();
  });

  it('given the free boss, then it is granted without a try', async () => {
    expect(await resolveBossGrant('t1', 'lexiconDragon', true, { lookup: free(), accessTrial: noTrial, tryUsed: unused() })).toEqual({ bossId: 'lexiconDragon', freeTry: false });
  });
});
