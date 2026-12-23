import { describe, expect, it } from 'vitest';
import { Hub } from '../hub';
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
});
