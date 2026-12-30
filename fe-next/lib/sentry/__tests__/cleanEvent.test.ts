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
