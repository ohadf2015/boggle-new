import http from 'node:http';
import net, { type AddressInfo } from 'node:net';
import type { Request, Response } from 'express';
import { afterEach, describe, expect, it } from 'vitest';
import { applyTeacherApiNoStore } from '../teacherApiNoStore';

/**
 * A Next route handler that sets no Cache-Control answers without one, and the Android app's
 * WebView (LOAD_CACHE_ELSE_NETWORK) stores such an answer and serves it until the next deploy.
 * Real node responses, because the header has to survive the implicit writeHead too.
 */
describe('applyTeacherApiNoStore', () => {
  let server: http.Server | null = null;
  afterEach(() => new Promise<void>((resolve) => (server ? server.close(() => resolve()) : resolve())));

  async function cacheControlOf(url: string, answer: (res: http.ServerResponse) => void): Promise<string | null> {
    server = http.createServer((req, res) => {
      applyTeacherApiNoStore(req as Request, res as Response, new URL(req.url ?? '/', 'http://x').pathname);
      answer(res);
    });
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const { port } = server.address() as AddressInfo;
    // A plain socket: the shared test setup answers http requests to /api itself.
    return new Promise((resolve, reject) => {
      const socket = net.connect(port, '127.0.0.1', () => {
        socket.write(`GET ${url} HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n`);
      });
      let raw = '';
      socket.on('data', (chunk) => { raw += chunk; });
      socket.on('error', reject);
      socket.on('end', () => resolve(/^cache-control: (.*)\r$/im.exec(raw)?.[1] ?? null));
    });
  }

  it.each([
    '/api/education/access-request',
    '/api/education/classroom/live-status',
    '/api/subscription/status',
    '/api/teacher/trial-usage',
  ])('given %s answers with no cache header, then it is never stored', async (url) => {
    expect(await cacheControlOf(url, (res) => { res.setHeader('content-type', 'application/json'); res.end('{}'); })).toBe('private, no-store');
  });

  it('given the handler writes its head itself, then the header is still there', async () => {
    expect(await cacheControlOf('/api/subscription/status?x=1', (res) => { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); })).toBe('private, no-store');
  });

  it('given the route chose its own caching, then that is kept', async () => {
    expect(await cacheControlOf('/api/education/social-proof', (res) => { res.setHeader('Cache-Control', 'public, s-maxage=600'); res.end('{}'); })).toBe('public, s-maxage=600');
    await new Promise<void>((resolve) => server!.close(() => resolve()));
    expect(await cacheControlOf('/api/education/social-proof', (res) => { res.writeHead(200, { 'cache-control': 'public, s-maxage=600' }); res.end('{}'); })).toBe('public, s-maxage=600');
  });

  it.each(['/api/educationx', '/api/random-name', '/he/education/access'])('leaves %s alone', async (url) => {
    expect(await cacheControlOf(url, (res) => res.end('ok'))).toBeNull();
  });
});
