import { beforeEach, expect, it, vi } from 'vitest';

const init = vi.hoisted(() => vi.fn());
vi.mock('@sentry/nextjs', () => ({ init }));

const PAGE = 'https://www.lexiclash.live/en/multiplayer?pin=SECRET&utm_source=mail';

const event = () => ({
  message: 'boom',
  request: { url: PAGE, query_string: 'room=SECRET&utm_source=mail', headers: { Referer: PAGE }, data: '{"gameCode":"SECRET","word":"cat"}' },
  tags: { 'socket.game_code': 'SECRET', 'socket.event': 'join' },
  contexts: {
    socket_event: { event: 'join', gameCode: 'SECRET', isHost: true },
    request: { query: { room: 'SECRET', code: 'SECRET', page: '2' }, body: { roomCode: 'SECRET', word: 'cat' } },
  },
  breadcrumbs: [
    { category: 'mp.timer', data: { gameCode: 'SECRET', remainingTime: 9 } },
    { category: 'navigation', data: { from: PAGE, to: '/en/join/SECRET' } },
  ],
});

beforeEach(() => { init.mockClear(); vi.resetModules(); });

it.each(['../clientInit', '../../../sentry.server.config', '../../../sentry.edge.config'])('%s sends no code field and no private address', async (config) => {
  await import(config);
  const { beforeSend } = init.mock.calls[0][0];
  const sent = beforeSend(event(), {});
  expect(JSON.stringify(sent)).not.toContain('SECRET');
  expect(sent).toMatchObject({
    message: 'boom',
    tags: { 'socket.event': 'join' },
    contexts: { socket_event: { event: 'join', isHost: true }, request: { query: { page: '2' }, body: { word: 'cat' } } },
    breadcrumbs: [{ data: { remainingTime: 9 } }, { category: 'navigation' }],
  });
  if (config === '../clientInit') expect(sent.request.data).toBe('{"word":"cat"}');
  else expect(sent.request).toEqual({ method: undefined, url: 'https://www.lexiclash.live/en/multiplayer', headers: {} });
});

it.each(['../../../sentry.server.config', '../../../sentry.edge.config'])('%s sends no address with its query', async (config) => {
  await import(config);
  const { beforeSend, beforeSendTransaction } = init.mock.calls[0][0];
  const raw = {
    message: 'Express error GET /api/x?email=SECRET',
    transaction: 'GET /z?email=SECRET',
    tags: { 'http.url': '/x?email=SECRET' },
    extra: { from: { url: '/y#email=SECRET' } },
    contexts: { nextjs: { request_path: '/en/page?token=SECRET' }, trace: { data: { 'http.target': '/en?token=SECRET' } } },
    exception: { values: [{ value: 'fetch https://db.example/rest?email=eq.SECRET failed. Why? See #3', stacktrace: { frames: [{ filename: 'webpack:///a.ts?1f2e' }] } }] },
    breadcrumbs: [
      { category: 'http', data: { url: 'https://db.example/rest?email=eq.SECRET', 'http.query': '?email=eq.SECRET', 'http.fragment': '#SECRET', status_code: 500 } },
      { category: 'console', message: '{"next":"?email=SECRET"}' },
    ],
    spans: [{ description: 'GET https://db.example/rest?email=eq.SECRET', data: { 'url.full': 'https://db.example/rest?email=eq.SECRET', 'url.query': '?email=eq.SECRET' } }],
  };
  for (const send of [beforeSend, beforeSendTransaction]) {
    const sent = send(structuredClone(raw), {});
    expect(JSON.stringify(sent)).not.toContain('SECRET');
    expect(sent.message).toBe('Express error GET /api/x');
    expect(sent.contexts.nextjs.request_path).toBe('/en/page');
    expect(sent.breadcrumbs[0].data).toEqual({ url: 'https://db.example/rest', status_code: 500 });
    expect(sent.exception.values[0].value).toBe('fetch https://db.example/rest failed. Why? See #3');
    expect(sent.exception.values[0].stacktrace.frames[0].filename).toBe('webpack:///a.ts?1f2e');
  }
});
