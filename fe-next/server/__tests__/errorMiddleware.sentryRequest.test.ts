// @vitest-environment node
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import express from 'express';
import request from 'supertest';

const sent = vi.hoisted(() => [] as string[]);
vi.mock('@sentry/nextjs', async (original) => {
  const loaded = await original<{ default: typeof import('@sentry/nextjs') }>();
  const sdk = loaded.default;
  const transport = () => ({ send: async (envelope: unknown) => { sent.push(JSON.stringify(envelope)); return {}; }, flush: async () => true });
  return { ...loaded, ...sdk, init: (options: object) => sdk.init({ ...options, tracesSampleRate: 1, transport } as never) };
});

import * as Sentry from '@sentry/nextjs';
import { errorHandler } from '../errorMiddleware';

// Sentry quotes the source lines around an error, so the fake secret is built, not written out.
const secret = ['FA', 'KE'].join('');

beforeAll(async () => {
  vi.stubEnv('NODE_ENV', 'production');
  vi.stubEnv('SENTRY_DSN', 'https://key@o1.ingest.sentry.io/1');
  await import('../../sentry.server.config');
});
afterAll(async () => { await Sentry.close(); vi.unstubAllEnvs(); });

it('sends Sentry no cookie, sign-in header, query value or body', async () => {
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => {
    // What the SDK records for each request by itself.
    Sentry.getIsolationScope().setSDKProcessingMetadata({
      normalizedRequest: {
        method: req.method, url: `http://localhost${req.url}`, query_string: `email=${secret}`,
        headers: req.headers as Record<string, string>, cookies: { session: secret }, data: JSON.stringify(req.body),
      },
    });
    next();
  });
  app.post('/x/boom', (req) => {
    Sentry.startSpan({
      name: 'POST /x/boom', forceTransaction: true,
      attributes: { 'http.request.header.cookie.session': secret, 'http.request.header.user_agent': 'test-agent', 'http.target': req.url, 'url.query': `email=${secret}` },
    }, () => {});
    throw new Error('kaboom');
  });
  app.use(errorHandler);
  await request(app).post(`/x/boom?email=${secret}`)
    .set('cookie', `session=${secret}`).set('authorization', `Bearer ${secret}`).set('x-new-header', secret).set('user-agent', 'test-agent')
    .send({ password: secret }).expect(500);
  await Sentry.flush(2000);

  const all = sent.join('\n');
  expect(all).toContain('kaboom');
  expect(all).toContain('"type":"transaction"');
  expect(all).toContain('"request":{"method":"POST","url":"/x/boom","headers":{"user-agent":"test-agent"');
  expect(all).toContain('"http.request.header.user_agent":"test-agent"');
  expect(all).not.toContain(secret);
});

it('sends Sentry no query from an outgoing call or a failed page', async () => {
  sent.length = 0;
  const target = createServer((_req, res) => { res.end('ok'); }).listen(0);
  const address = `http://localhost:${(target.address() as AddressInfo).port}/rest/v1/profiles`;
  await Sentry.withIsolationScope(async () => {
    await fetch(`${address}?email=eq.${secret}`).then((res) => res.text());
    Sentry.captureRequestError(
      new Error('page failed'),
      { path: `/en/page?token=${secret}`, method: 'GET', headers: { cookie: `session=${secret}` } },
      { routerKind: 'App Router', routePath: '/[locale]/page', routeType: 'render' },
    );
  });
  await Sentry.flush(2000);
  target.close();

  const all = sent.join('\n');
  expect(all).toContain('page failed');
  expect(all).toContain(`"url":"${address}"`);
  expect(all).toContain('"request_path":"/en/page"');
  expect(all).not.toContain(secret);
});
