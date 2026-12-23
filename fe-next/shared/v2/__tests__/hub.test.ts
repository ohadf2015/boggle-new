import { describe, expect, it } from 'vitest';
import { Hub, type HubDeps } from '../hub';
import { MemoryTally } from '../rarest/crowd';

describe('the hub', () => {
  it('tells everybody what happened before it shows how things stand', () => {
    let now = 0;
    const heard: string[] = [];
    const hub = new Hub({ clues: { en: [], he: [] }, globe: { en: { source: '', words: 'cat dog' }, he: { source: '', words: 'חתול כלב' } }, tally: new MemoryTally(), isWord: () => false, rng: () => 0.4, now: () => now });
    const line = hub.connect('k1', { view: () => heard.push('view'), fx: () => heard.push('fx'), moved: () => {} });
    line.hello({ name: 'Noa', look: { color: 0, hat: 0 }, lang: 'en' });
    heard.length = 0;
    // A bot hops in: one message about the hop, one with the new room.
    while (!heard.length && now < 10_000) {
      now += 100;
      hub.tick();
    }
    expect(heard).toEqual(['fx', 'view']);
  });

  function make(over: Partial<HubDeps> = {}) {
    let now = 0;
    const broken: string[] = [];
    const hub = new Hub({ clues: { en: [], he: [] }, globe: { en: { source: '', words: 'cat dog' }, he: { source: '', words: 'חתול כלב' } }, tally: new MemoryTally(), isWord: () => false, rng: Math.random, now: () => now, onBroken: (code) => broken.push(code), ...over });
    let views = 0;
    const join = (key: string, code?: string, mayOpen?: () => boolean) => {
      const line = hub.connect(key, { view: () => views++, fx: () => {}, moved: () => {} }, mayOpen);
      return { ...line, reply: line.hello({ code, name: key, look: { color: 0, hat: 0 }, lang: 'en' }) };
    };
    return { hub, join, broken, views: () => views, wait: (ms: number) => { now += ms; hub.tick(); } };
  }

  it('closes a room its last person walked out of, but keeps it for one who lost the connection', () => {
    const h = make();
    h.join('a').leave();
    expect(h.hub.size).toBe(0);
    h.join('b').close();
    expect(h.hub.size).toBe(1);
  });

  it('gives up an empty room rather than turn a new player away', () => {
    const h = make({ maxRooms: 2 });
    h.join('a', 'AAAA').close();
    h.join('b', 'BBBB');
    expect(h.join('c', 'CCCC').reply.ok).toBe(true);
    expect(h.join('d', 'DDDD').reply).toEqual({ ok: false, why: 'busy' });
    expect(h.join('e', 'BBBB').reply.ok).toBe(true);
  });

  it('asks before it opens a room, not before joining one', () => {
    const h = make();
    h.join('a', 'AAAA');
    expect(h.join('b', undefined, () => false).reply).toEqual({ ok: false, why: 'busy' });
    expect(h.join('b', 'AAAA', () => false).reply.ok).toBe(true);
  });

  it('closes a room that breaks and leaves the others playing', () => {
    const h = make({ rng: () => 0.4 });
    h.join('a', 'AAAA');
    h.join('b', 'BBBB');
    const bad = (h.hub as unknown as { rooms: Map<string, { tick: () => void }> }).rooms.get('AAAA')!;
    bad.tick = () => { throw new Error('boom'); };
    h.wait(100);
    expect(h.broken).toEqual(['AAAA']);
    expect(h.hub.size).toBe(1);
  });

  it('does not send the room again for every tap in a flood', () => {
    const h = make();
    const a = h.join('a', 'AAAA');
    h.join('b', 'AAAA');
    const before = h.views();
    for (let i = 0; i < 100; i++) a.act({ t: 'look', look: { color: i % 2, hat: 0 } });
    expect(h.views() - before).toBeLessThanOrEqual(2);
    h.wait(100);
    expect(h.views() - before).toBeGreaterThanOrEqual(2);
  });
});
