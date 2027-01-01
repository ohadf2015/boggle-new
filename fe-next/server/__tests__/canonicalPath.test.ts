import http from 'node:http';
import type { AddressInfo } from 'node:net';
import express from 'express';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { isCanonicalPath, requireCanonicalPath } from '../canonicalPath';

let server: http.Server;

beforeAll(async () => {
  const app = express();
  app.use(requireCanonicalPath);
  app.use((_req, res) => { res.status(200).end('ok'); });
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
});
afterAll(() => { server.close(); });

const statusFor = (path: string) =>
  new Promise<number | undefined>((resolve, reject) => {
    http
      .request({ host: '127.0.0.1', port: (server.address() as AddressInfo).port, path }, (res) => {
        res.resume();
        resolve(res.statusCode);
      })
      .on('error', reject)
      .end();
  });

describe('requireCanonicalPath', () => {
  it.each(['/a/../b', '/a/./b', '/a/%2e%2E/b', '/a/.%2e/b', '/a/..', '/a\\b'])('answers 404 for %s', async (path) => {
    expect(await statusFor(path)).toBe(404);
  });

  it.each(['/', '/.well-known/assetlinks.json', '/en/daily', '/api/x?next=/a/../b', '/a..b/c', '/api/player-profile/%D7%90'])(
    'serves %s',
    async (path) => {
      expect(await statusFor(path)).toBe(200);
    },
  );

  it('agrees with URL normalisation', () => {
    for (const path of ['/api/../x', '/x\\y', '/%2e/x']) {
      expect(new URL(path, 'http://h').pathname).not.toBe(path);
      expect(isCanonicalPath(path)).toBe(false);
    }
  });
});
