/**
 * The live connection for LexiClash v2 rooms, on its own namespace so nothing in
 * it can disturb the games people play today.
 *
 * Rooms live in this process's memory, like every other live game here. A server
 * restart empties them; screens reconnect with the same code and land together
 * in a fresh room.
 */
import type { Namespace, Server, Socket } from 'socket.io';
import { Hub, TICK_MS, type HubDeps } from '../../shared/v2/hub';
import { MemoryTally } from '../../shared/v2/rarest/crowd';
import enGlobe from '../../shared/v2/globe/data/en.json';
import heGlobe from '../../shared/v2/globe/data/he.json';
import type { ClueFile } from '../../shared/v2/rarest/types';
import type { V2Lang } from '../../shared/v2/types';
import enData from '../../shared/v2/rarest/data/en.json';
import heData from '../../shared/v2/rarest/data/he.json';
import { isProfaneToken } from '../utils/chatProfanity';
import { readAction, readHello } from './messages';
import { isPlayableWord, loadWords } from './words';

export const V2_NAMESPACE = '/v2';
const DEVICE_RE = /^[a-z0-9-]{8,40}$/i;

/** A burst of taps is fine, a flood is not. */
const BURST = 40;
const PER_SECOND = 20;

export interface V2Options {
  /** Returns the user id for people who may play, null for everybody else. */
  allow: (token: unknown) => Promise<string | null>;
  /** For tests. */
  hub?: Partial<HubDeps>;
  loadWords?: (lang: V2Lang) => Promise<void>;
  log?: (message: string, extra?: Record<string, unknown>) => void;
}

const niceName = (name: string) => (name.split(/\s+/).some(isProfaneToken) ? '' : name);

export function registerV2(io: Server, opts: V2Options): { hub: Hub; stop: () => void } {
  const hub = new Hub({
    clues: { en: (enData as unknown as ClueFile).clues, he: (heData as unknown as ClueFile).clues },
    globe: { en: enGlobe, he: heGlobe },
    tally: new MemoryTally(),
    isWord: isPlayableWord,
    rng: Math.random,
    now: Date.now,
    niceName,
    ...opts.hub,
  });
  const load = opts.loadWords ?? loadWords;
  const ns: Namespace = io.of(V2_NAMESPACE);

  // The clock runs only while somebody has a room open.
  let timer: NodeJS.Timeout | null = null;
  const stop = () => {
    if (timer) clearInterval(timer);
    timer = null;
  };
  const wake = () => {
    timer ??= setInterval(() => {
      try {
        hub.tick();
      } catch (err) {
        opts.log?.('v2 tick failed', { err: String(err) });
      }
      if (hub.size === 0) stop();
    }, TICK_MS);
  };

  ns.use((socket, next) => {
    void opts.allow(socket.handshake.auth?.token).then((userId) => {
      if (!userId) return next(new Error('not-found'));
      socket.data.v2User = userId;
      next();
    }, () => next(new Error('not-found')));
  });

  ns.on('connection', (socket: Socket) => {
    const device = String(socket.handshake.auth?.device ?? '');
    // One person on two phones is two players; the same phone coming back is the same player.
    const key = `${socket.data.v2User}:${DEVICE_RE.test(device) ? device : socket.id}`;
    const line = hub.connect(key, {
      view: (v) => socket.emit('view', v),
      fx: (f) => socket.emit('fx', f),
      moved: () => socket.emit('moved'),
    });

    let tokens = BURST;
    let last = Date.now();
    const allowed = () => {
      const now = Date.now();
      tokens = Math.min(BURST, tokens + ((now - last) / 1000) * PER_SECOND);
      last = now;
      return tokens >= 1 && (tokens--, true);
    };
    const answer = (reply: unknown, value: unknown) => {
      if (typeof reply === 'function') reply(value);
    };

    socket.on('hello', (raw: unknown, reply: unknown) => {
      const req = allowed() ? readHello(raw) : null;
      if (!req) return answer(reply, { ok: false, why: 'bad-request' });
      void load(req.lang).catch((err) => opts.log?.('v2 words did not load', { lang: req.lang, err: String(err) }));
      const res = line.hello(req);
      if (res.ok) wake();
      answer(reply, res);
    });
    socket.on('act', (raw: unknown, reply: unknown) => {
      const action = allowed() ? readAction(raw) : null;
      answer(reply, action ? line.act(action) : { ok: false, why: 'bad-request' });
    });
    socket.on('leave', () => line.leave());
    socket.on('disconnect', () => line.close());
  });

  return { hub, stop };
}
