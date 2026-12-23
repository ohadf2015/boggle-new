import { Hub, TICK_MS, type HubDeps } from '@/shared/v2/hub';
import { MemoryBoard } from '@/shared/v2/daily';
import type { Dial } from './link';

/**
 * A whole room inside the page, with the same rules the server runs. For trying
 * the game against bots with no server, and for tests.
 */
export function dialLocal(deps: Pick<HubDeps, 'clues' | 'globe' | 'tally' | 'isWord'>): Dial {
  const hub = new Hub({ rng: Math.random, now: Date.now, daily: new MemoryBoard(), ...deps });
  return (device, on) => {
    const line = hub.connect(device, { view: on.view, fx: on.fx, moved: on.moved });
    const timer = setInterval(() => hub.tick(), TICK_MS);
    const start = setTimeout(on.up, 0);
    return {
      hello: async (req) => line.hello(req),
      act: async (a) => line.act(a),
      leave: () => line.leave(),
      close: () => {
        clearTimeout(start);
        clearInterval(timer);
        line.close();
      },
    };
  };
}
