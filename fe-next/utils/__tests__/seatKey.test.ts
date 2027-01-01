// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { planNotSeatedRejoin, planReconnectRejoin } from '@/utils/socketRejoin';

/** What a page has after a reload: storage only. */
const freshTab = async () => { vi.resetModules(); return (await import('@/utils/seatKey')).getSeatKey; };

describe('the key of a seat', () => {
  afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); sessionStorage.clear(); });

  it('is random per room and survives a reload', async () => {
    const getSeatKey = await freshTab();
    const key = getSeatKey('AAAA11');
    expect(key).toMatch(/^[a-f0-9]{64}$/);
    expect(getSeatKey('BBBB22')).not.toBe(key);
    expect((await freshTab())('aaaa11')).toBe(key);
  });

  it('two tabs in two rooms both keep theirs', async () => {
    const tabA = await freshTab();
    const tabB = await freshTab();
    const [a, b] = [tabA('AAAA11'), tabB('BBBB22')];
    expect((await freshTab())('AAAA11')).toBe(a);
    expect((await freshTab())('BBBB22')).toBe(b);
  });

  it('stays the same on the page when storage is blocked or damaged', async () => {
    localStorage.setItem('lexiclash_seat_keys', '{"x":1}');
    const blocked = () => { throw new Error('blocked'); };
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
    const getSeatKey = await freshTab();
    expect(getSeatKey('AAAA11')).toMatch(/^[a-f0-9]{64}$/);
    expect(getSeatKey('AAAA11')).toBe(getSeatKey('AAAA11'));
  });

  it('goes out with both automatic rejoins but is not in the remembered join', async () => {
    const intent = { gameCode: 'AAAA11', username: 'Ana' };
    const back = planReconnectRejoin({ isReconnect: true, intent });
    expect(back?.seatKey).toMatch(/^[a-f0-9]{64}$/);
    expect(planNotSeatedRejoin({ errorCode: 'PLAYER_NOT_IN_GAME', intent, lastAttemptAt: 0, now: 10_000 })?.seatKey).toBe(back?.seatKey);
    expect(intent).not.toHaveProperty('seatKey');
  });
});
