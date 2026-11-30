import { describe, it, expect } from 'vitest';
import { NextRequest } from 'next/server';
import { POST, GET, OPTIONS } from '../route';
import { GET as getServerCard } from '../server-card/route';
import { GET as getAiCatalog } from '../../.well-known/ai-catalog/route';

function rpc(body: unknown) {
  return new NextRequest('https://www.lexiclash.live/api/mcp', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      'mcp-protocol-version': '2025-06-18',
      'x-forwarded-for': '203.0.113.7',
    },
    body: JSON.stringify(body),
  });
}

describe('/api/mcp route', () => {
  it('checks a word with the game dictionary', async () => {
    const res = await POST(
      rpc({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'check_word', arguments: { word: 'garden', language: 'en' } } }),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.result.structuredContent).toMatchObject({ word: 'garden', valid: true });
  });

  it('answers GET with 405 and preflight with 204', async () => {
    expect((await GET(new NextRequest('https://www.lexiclash.live/api/mcp'))).status).toBe(405);
    expect((await OPTIONS(new NextRequest('https://www.lexiclash.live/api/mcp', { method: 'OPTIONS' }))).status).toBe(204);
  });

  it('serves the server card and the AI catalog', async () => {
    expect((await getServerCard().json()).remotes[0].url).toBe('https://www.lexiclash.live/mcp');
    expect((await getAiCatalog().json()).entries[0].url).toBe('https://www.lexiclash.live/mcp/server-card');
  });
});
