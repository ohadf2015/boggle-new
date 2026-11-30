import { describe, it, expect, vi } from 'vitest';
import { handleMcpRequest } from '../mcpHttp';

const deps = { checkWord: vi.fn(async () => ({ isValid: true, source: 'dictionary' })) };

function rpc(body: unknown, headers: Record<string, string> = {}) {
  return new Request('https://www.lexiclash.live/mcp', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers },
    body: JSON.stringify(body),
  });
}

const INIT = {
  jsonrpc: '2.0',
  id: 1,
  method: 'initialize',
  params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } },
};

describe('MCP over streamable HTTP (stateless)', () => {
  it('answers initialize with the server info as JSON', async () => {
    const res = await handleMcpRequest(rpc(INIT), deps);
    expect(res.status).toBe(200);
    expect(res.headers.get('access-control-allow-origin')).toBe('*');
    const body = await res.json();
    expect(body.result.serverInfo.name).toBe('live.lexiclash/lexiclash');
    expect(body.result.capabilities.tools).toBeDefined();
  });

  it('lists tools without a session', async () => {
    const res = await handleMcpRequest(
      rpc({ jsonrpc: '2.0', id: 2, method: 'tools/list' }, { 'mcp-protocol-version': '2025-06-18' }),
      deps,
    );
    const body = await res.json();
    expect(body.result.tools.map((t: { name: string }) => t.name)).toContain('get_daily_challenge');
  });

  it('calls a tool', async () => {
    const res = await handleMcpRequest(
      rpc(
        { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'check_word', arguments: { word: 'cat' } } },
        { 'mcp-protocol-version': '2025-06-18' },
      ),
      deps,
    );
    const body = await res.json();
    expect(body.result.structuredContent).toEqual({ word: 'cat', language: 'en', valid: true, source: 'dictionary' });
  });

  it('refuses GET and DELETE with 405 (no server-initiated stream, no sessions)', async () => {
    for (const method of ['GET', 'DELETE']) {
      const res = await handleMcpRequest(new Request('https://www.lexiclash.live/mcp', { method }), deps);
      expect(res.status).toBe(405);
      expect(res.headers.get('allow')).toBe('POST, OPTIONS');
    }
  });

  it('answers CORS preflight', async () => {
    const res = await handleMcpRequest(new Request('https://www.lexiclash.live/mcp', { method: 'OPTIONS' }), deps);
    expect(res.status).toBe(204);
    expect(res.headers.get('access-control-allow-headers')).toMatch(/mcp-protocol-version/i);
  });
});
