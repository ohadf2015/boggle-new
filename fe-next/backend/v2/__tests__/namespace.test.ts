import { createServer, type Server as HttpServer } from 'http';
import type { AddressInfo } from 'net';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Server } from 'socket.io';
import { io as dial, type Socket } from 'socket.io-client';
import { registerV2, V2_NAMESPACE } from '../namespace';
import { adminFromToken } from '../access';
import words from '../../../shared/v2/globe/data/en.json';
import { TILE_COUNT } from '../../../shared/v2/globe/grid';
import { Lexicon } from '../../../shared/v2/globe/lexicon';
import { sideAt } from '../../../shared/v2/globe/types';
import type { Action, Fx, HelloReply, HelloRequest, Result, RoomView } from '../../../shared/v2/types';

// The shared test setup fakes sockets; this file is about the real thing.
vi.unmock('socket.io');
vi.unmock('socket.io-client');
vi.unmock('http');

const HELLO: HelloRequest = { name: 'Noa', look: { color: 0, hat: 0 }, lang: 'en' };

let http: HttpServer;
let io: Server;
let v2: ReturnType<typeof registerV2>;
let url: string;
let open: Socket[] = [];

beforeEach(async () => {
  http = createServer();
  io = new Server(http);
  v2 = registerV2(io, { allow: async (t) => (typeof t === 'string' && t.startsWith('admin') ? t : null), hub: { isWord: () => false }, loadWords: async () => {} });
  await new Promise<void>((r) => http.listen(0, r));
  url = `http://127.0.0.1:${(http.address() as AddressInfo).port}${V2_NAMESPACE}`;
});
afterEach(async () => {
  for (const s of open) s.disconnect();
  open = [];
  v2.stop();
  await io.close();
});

function player(token: string | undefined, device = 'device-one') {
  const socket = dial(url, { auth: { token, device }, transports: ['websocket'], reconnection: false, forceNew: true });
  open.push(socket);
  const p = {
    socket,
    view: null as RoomView | null,
    connected: new Promise<void>((ok, no) => { socket.on('connect', ok); socket.on('connect_error', no); }),
    hello: (over: Partial<HelloRequest> = {}) => socket.emitWithAck('hello', { ...HELLO, ...over }).then((r: HelloReply) => { if (r.ok) p.view = r.view; return r; }),
    act: (a: Action) => socket.emitWithAck('act', a) as Promise<Result>,
    until: (test: (v: RoomView) => boolean) => vi.waitFor(() => { if (!p.view || !test(p.view)) throw new Error('not yet'); return p.view; }, { timeout: 12_000, interval: 30 }),
  };
  socket.on('view', (v: RoomView) => { p.view = v; });
  return p;
}

describe('who gets in', () => {
  it('turns everybody but admins away, with nothing that gives v2 away', async () => {
    await expect(player(undefined).connected).rejects.toThrow('not-found');
    await expect(player('some-player').connected).rejects.toThrow('not-found');
    await expect(player('admin-1').connected).resolves.toBeUndefined();
  });

  it('checks the admin flag of the verified account and fails closed', async () => {
    const db = (is_admin: unknown, user: { id: string } | null = { id: 'u1' }, error: unknown = null) => ({
      auth: { getUser: async () => ({ data: { user }, error: null }) },
      from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { is_admin }, error }) }) }) }),
    });
    expect(await adminFromToken('t', db(true))).toBe('u1');
    expect(await adminFromToken('t', db(false))).toBeNull();
    expect(await adminFromToken('t', db(null))).toBeNull();
    expect(await adminFromToken('t', db(true, null))).toBeNull();
    expect(await adminFromToken('t', db(true, { id: 'u1' }, new Error('down')))).toBeNull();
    expect(await adminFromToken(undefined, db(true))).toBeNull();
    expect(await adminFromToken('t', null)).toBeNull();
    expect(await adminFromToken({ evil: 1 }, db(true))).toBeNull();
  });
});

describe('playing over a real connection', () => {
  it('opens a room, fills it with bots and starts when ready', async () => {
    const a = player('admin-1');
    const r = await a.hello();
    expect(r).toMatchObject({ ok: true, reopened: false });
    await a.until((v) => v.seats.some((s) => s.bot));
    expect(await a.act({ t: 'ready', on: true })).toEqual({ ok: true });
    await a.until((v) => v.phase.name === 'countdown');
  });

  it('puts two people in one room and opens an old code again', async () => {
    const a = player('admin-1');
    await a.hello({ code: 'WXYZ' });
    expect(a.view!.code).toBe('WXYZ');
    const b = player('admin-2');
    expect(await b.hello({ code: 'WXYZ', name: 'Dan' })).toMatchObject({ ok: true, reopened: false });
    await a.until((v) => v.seats.some((s) => s.name === 'Dan'));
  });

  it('gives a phone its seat back after a drop, and hands it to the newest tab', async () => {
    const a = player('admin-1');
    await a.hello();
    const { code, you } = a.view!;
    a.socket.disconnect();
    const again = player('admin-1');
    await again.hello({ code });
    expect(again.view!.you).toBe(you);
    const moved = new Promise((r) => again.socket.on('moved', r));
    const tab = player('admin-1');
    await tab.hello({ code });
    await moved;
    expect(tab.view!.you).toBe(you);
    expect(await again.act({ t: 'ready', on: true })).toEqual({ ok: false, why: 'gone' });
  });

  it('plays World Clash: everybody sees the finger, the claim and the new land', async () => {
    const a = player('admin-1');
    await a.hello({ code: 'GLBE' });
    const b = player('admin-2');
    await b.hello({ code: 'GLBE', name: 'Dan' });
    await a.act({ t: 'bots', n: 0 });
    expect(await b.act({ t: 'game', game: 'globe' })).toEqual({ ok: true });
    await a.act({ t: 'ready', on: true });
    await b.act({ t: 'ready', on: true });
    const { globe, you } = await a.until((v) => v.phase.name === 'grab');
    const seen: Fx[] = [];
    b.socket.on('fx', (f: Fx[]) => seen.push(...f));

    const lex = new Lexicon(words.words);
    let path: number[] | null = null;
    for (let i = 0; i < TILE_COUNT && !path; i++) path = lex.find(i, [...globe!.letters], 3, () => 0, (_, p) => p.every((k) => globe!.own[k] === '.'));
    expect(await a.act({ t: 'trace', path: path! })).toEqual({ ok: true, word: true });
    expect(await a.act({ t: 'swipe', path: path! })).toEqual({ ok: true });
    const after = await b.until((v) => path!.every((k) => v.globe!.sides[sideAt(v.globe!.own, k)] === you));
    expect(after.seats.find((s) => s.id === you)!.score).toBeGreaterThan(8);
    await vi.waitFor(() => expect(seen.map((f) => f.k)).toEqual(expect.arrayContaining(['trace', 'claim'])));
    for (const bad of [{ t: 'swipe', path: [1.5] }, { t: 'trace', path: Array(50).fill(1) }, { t: 'swipe' }, { t: 'game', game: 'chess' }]) {
      expect(await a.socket.emitWithAck('act', bad)).toEqual({ ok: false, why: 'bad-request' });
    }
  }, 15_000);

  it('survives nonsense', async () => {
    const a = player('admin-1');
    expect(await a.socket.emitWithAck('hello', null)).toEqual({ ok: false, why: 'bad-request' });
    await a.hello();
    for (const bad of [null, 5, {}, { t: 'move', x: 'a' }, { t: 'move', x: NaN, z: 1 }, { t: 'answer', word: 'x'.repeat(5000) }, { t: 'constructor' }]) {
      expect(await a.socket.emitWithAck('act', bad)).toEqual({ ok: false, why: 'bad-request' });
    }
    a.socket.emit('act', { t: 'ready', on: true }); // no reply asked for
    await a.until((v) => v.phase.name === 'countdown');
  });

  it('stops listening to a flood', async () => {
    const a = player('admin-1');
    await a.hello();
    const all = await Promise.all(Array.from({ length: 120 }, (_, i) => a.act({ t: 'move', x: i % 3, z: 0 })));
    expect(all.filter((r) => !r.ok).length).toBeGreaterThan(40);
  });
});
