import { expect, it } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '@/test/msw/server';
import { POST } from '../route';

it('masks every address the widget collected and keeps what the person wrote', async () => {
  let sent: Record<string, unknown> = {};
  server.use(
    http.post('https://server-production-14a9.up.railway.app/api/v1/feedback', async ({ request }) => {
      sent = (await request.json()) as Record<string, unknown>;
      return HttpResponse.json({ id: 'fb-1' });
    }),
  );
  const words = { whatToChange: 'My link /en/join/WORDS7 is broken', expectedBehavior: 'It opens', screenshotDataUrl: 'data:image/png;base64,AAAA' };
  const res = await POST(new Request('https://www.lexiclash.live/api/v1/feedback?sdk=t', {
    method: 'POST',
    body: JSON.stringify({
      ...words,
      pageContext: { url: 'https://www.lexiclash.live/en/join/SECRET', routeHistory: [{ url: '/en/join/SECRET' }] },
      replay: { events: [{ type: 4, data: { href: 'https://www.lexiclash.live/en/multiplayer?pin=SECRET&utm_source=mail' } }] },
    }),
  }));
  expect(res.status).toBe(200);
  expect(sent).toMatchObject(words);
  expect(JSON.stringify(sent)).not.toContain('SECRET');
  expect(JSON.stringify(sent)).toContain('?pin=hidden&utm_source=mail');
});
