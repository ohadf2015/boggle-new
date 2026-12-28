/**
 * The live connection for LexiClash v2 rooms, on its own namespace so nothing in
 * it can disturb the games people play today.
 *
 * Rooms live in this process's memory, like every other live game here. A server
 * restart empties them; screens reconnect with the same code and land together
 * in a fresh room.
 */
import type { Namespace, Server, Socket } from 'socket.io';
import { Adapter } from 'socket.io-adapter';
import { getSharedRedisClient } from '../redis/connection';
import { limitConnectionsPerIp, limitTotalConnections } from '../../server/connectionLimits';
import { Hub, TICK_MS, type HubDeps } from '../../shared/v2/hub';
import { MemoryTally } from '../../shared/v2/rarest/crowd';
import enGlobe from '../../shared/v2/globe/data/en.json';
import heGlobe from '../../shared/v2/globe/data/he.json';
import type { ClueFile } from '../../shared/v2/rarest/types';
import type { V2Lang } from '../../shared/v2/types';
import enData from '../../shared/v2/rarest/data/en.json';
import heData from '../../shared/v2/rarest/data/he.json';
import { cleanClues, cleanWords, isRudeName } from './clean';
import { RedisBoard } from './dailyBoard';
import { readAction, readHello } from './messages';
import { isPlayableWord, loadWords } from './words';

export const V2_NAMESPACE = '/v2';
const DEVICE_RE = /^[a-z0-9-]{8,40}$/i;
const GUEST_RE = /^[a-z0-9_-]{6,64}$/i;

/** A burst of taps is fine, a flood is not. */
const BURST = 40;
const PER_SECOND = 20;

export interface V2Options {
  /** May they play at all? */
  allow: (token: unknown) => Promise<boolean>;
  /** The account behind a token, once checked: a finished daily counts for it. */
  whoIs?: (token: unknown) => Promise<string | null>;
  /** New rooms from one address. A class shares one. */
  roomsPerMinute?: number;
  /** For tests. */
  hub?: Partial<HubDeps>;
  loadWords?: (lang: V2Lang) => Promise<void>;
  log?: (message: string, extra?: Record<string, unknown>) => void;
}

/** Of the 500 connections the server takes for the games people play today. */
const MAX_V2_CONNECTIONS = 300;

const niceName = (name: string) => (isRudeName(name) ? '' : name);

export function registerV2(io: Server, opts: V2Options): { hub: Hub; stop: () => void } {
  const hub = new Hub({
    clues: { en: cleanClues((enData as unknown as ClueFile).clues), he: cleanClues((heData as unknown as ClueFile).clues) },
    globe: { en: cleanWords(enGlobe), he: cleanWords(heGlobe) },
    tally: new MemoryTally(),
    daily: new RedisBoard(getSharedRedisClient),
    isWord: isPlayableWord,
    rng: Math.random,
    now: Date.now,
    niceName,
    onBroken: (code, err) => opts.log?.('v2 room trouble', { code, err: String(err) }),
    ...opts.hub,
  });
  const load = opts.loadWords ?? loadWords;
  const ns: Namespace = io.of(V2_NAMESPACE);
  // Rooms live here only. The shared adapter would send every view through Redis, or keep it for minutes to replay.
  const own = ns as unknown as { _initAdapter: () => void; adapter: Adapter };
  own._initAdapter = () => { own.adapter = new Adapter(ns); };
  own._initAdapter();

  const opened = new Map<string, number>();
  const everyMinute = setInterval(() => opened.clear(), 60_000);
  everyMinute.unref();

  // The clock runs only while somebody has a room open.
  let timer: NodeJS.Timeout | null = null;
  const stop = () => {
    if (timer) clearInterval(timer);
    timer = null;
  };
  const close = () => {
    stop();
    clearInterval(everyMinute);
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

  // The limits on the main connection do not see this one.
  ns.use(limitConnectionsPerIp({ sockets: ns }));
  ns.use(limitTotalConnections({ sockets: ns }, MAX_V2_CONNECTIONS));
  ns.use((socket, next) => {
    void opts.allow(socket.handshake.auth?.token).then((ok) => next(ok ? undefined : new Error('not-found')), () => next(new Error('not-found')));
  });

  ns.on('connection', (socket: Socket) => {
    const device: unknown = socket.handshake.auth?.device;
    // The phone is the player, signed in or not, so a sign-in that starts or ends mid-game costs nobody a seat.
    const key = typeof device === 'string' && DEVICE_RE.test(device) ? device : socket.id;
    // Not waited for: a slow sign-in check must not hold the game back.
    let user: string | null = null;
    void opts.whoIs?.(socket.handshake.auth?.token).then((id) => { user = id; }, () => {});
    const guestId: unknown = socket.handshake.auth?.guest;
    const guest = typeof guestId === 'string' && GUEST_RE.test(guestId) ? guestId : null;
    const ip = String(socket.data.clientIp);
    const mayOpen = () => {
      const n = (opened.get(ip) ?? 0) + 1;
      opened.set(ip, n);
      return n <= (opts.roomsPerMinute ?? 60);
    };
    const line = hub.connect(key, {
      view: (v) => socket.emit('view', v),
      fx: (f) => socket.emit('fx', f),
      moved: () => socket.emit('moved'),
    }, mayOpen, () => ({ user, guest }));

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
    /** An error in here would otherwise end the process, with everybody's games in it. */
    const safely = (event: string, run: (raw: unknown, reply: unknown) => void) =>
      socket.on(event, (raw: unknown, reply: unknown) => {
        try {
          run(raw, reply);
        } catch (err) {
          opts.log?.('v2 message failed', { event, err: String(err) });
          answer(reply, { ok: false, why: 'bad-request' });
        }
      });

    safely('hello', (raw, reply) => {
      const req = allowed() ? readHello(raw) : null;
      if (!req) return answer(reply, { ok: false, why: 'bad-request' });
      void load(req.lang).catch((err) => opts.log?.('v2 words did not load', { lang: req.lang, err: String(err) }));
      const res = line.hello(req);
      if (res.ok) wake();
      answer(reply, res);
    });
    safely('act', (raw, reply) => {
      const action = allowed() ? readAction(raw) : null;
      answer(reply, action ? line.act(action) : { ok: false, why: 'bad-request' });
    });
    safely('leave', () => line.leave());
    safely('disconnect', () => line.close());
  });

  return { hub, stop: close };
}
