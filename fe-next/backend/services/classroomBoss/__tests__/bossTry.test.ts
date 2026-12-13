import { describe, it, expect, vi } from 'vitest';
import { settleRoundBoss } from '../bossTry';

vi.mock('../../../utils/logger', () => ({ default: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() } }));

describe('settleRoundBoss (spend the free try when the round starts)', () => {
  it('given a round that is not a free try, then the boss stands and nothing is written', async () => {
    const claim = vi.fn();
    expect(await settleRoundBoss('t1', 'msGrammar', false, true, { claim, onStarted: vi.fn() })).toBe('msGrammar');
    expect(await settleRoundBoss('t1', undefined, true, true, { claim, onStarted: vi.fn() })).toBeUndefined();
    expect(claim).not.toHaveBeenCalled();
  });

  it('given the first round of a free try, then the try is recorded, the boss fights and boss_try_started fires', async () => {
    const claim = vi.fn().mockResolvedValue('claimed');
    const onStarted = vi.fn();
    expect(await settleRoundBoss('t1', 'msGrammar', true, true, { claim, onStarted })).toBe('msGrammar');
    expect(claim).toHaveBeenCalledWith('t1', 'msGrammar');
    expect(onStarted).toHaveBeenCalledWith('t1', 'msGrammar');
  });

  it('given the try was already spent (a rematch, or a second room), then this round fights the free boss', async () => {
    const onStarted = vi.fn();
    expect(await settleRoundBoss('t1', 'msGrammar', true, true, { claim: vi.fn().mockResolvedValue('used'), onStarted })).toBe('lexiconDragon');
    expect(onStarted).not.toHaveBeenCalled();
  });

  it('given the write fails, throws or hangs, then the round still starts with the free boss', async () => {
    expect(await settleRoundBoss('t1', 'msGrammar', true, true, { claim: vi.fn().mockResolvedValue('error'), onStarted: vi.fn() })).toBe('lexiconDragon');
    expect(await settleRoundBoss('t1', 'msGrammar', true, true, { claim: vi.fn().mockRejectedValue(new Error('down')), onStarted: vi.fn() })).toBe('lexiconDragon');
    const hang = vi.fn(() => new Promise<'claimed'>(() => {}));
    expect(await settleRoundBoss('t1', 'msGrammar', true, true, { claim: hang, onStarted: vi.fn(), timeoutMs: 10 })).toBe('lexiconDragon');
  });

  it('given a rehearsal or a round without a real class, then the try is kept and the round fights the free boss', async () => {
    const claim = vi.fn();
    expect(await settleRoundBoss('t1', 'msGrammar', true, false, { claim, onStarted: vi.fn() })).toBe('lexiconDragon');
    expect(claim).not.toHaveBeenCalled();
  });
});
