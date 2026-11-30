// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';
import { NextRequest } from 'next/server';

const loadDictionaryWords = vi.hoisted(() => vi.fn(async () => ['cat', 'act', 'tac', 'cart', 'dog']));
vi.mock('../../word-solver/dictionaryLoader', () => ({ loadDictionaryWords }));

import { POST, GET } from '../route';

let ip = 0;
async function rpc(body: unknown) {
  ip += 1;
  const res = await POST(
    new NextRequest('http://localhost/api/mcp', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': `10.9.${ip >> 8}.${ip & 255}` },
      body: JSON.stringify(body),
    }),
  );
  return { status: res.status, data: res.status === 202 ? null : await res.json() };
}

async function callTool(name: string, args: Record<string, unknown>) {
  const { data } = await rpc({ jsonrpc: '2.0', id: 9, method: 'tools/call', params: { name, arguments: args } });
  return JSON.parse(data.result.content[0].text);
}

describe('/api/mcp', () => {
  it('initialize returns server info and tools capability', async () => {
    const { data } = await rpc({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
    expect(data.result.serverInfo.name).toBe('lexiclash');
    expect(data.result.capabilities.tools).toBeDefined();
  });

  it('tools/list names the three read-only tools', async () => {
    const { data } = await rpc({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
    expect(data.result.tools.map((t: { name: string }) => t.name).sort()).toEqual([
      'check_word',
      'get_daily_puzzle',
      'solve_board',
    ]);
  });

  it('solve_board returns words formable from the letters', async () => {
    const out = await callTool('solve_board', { letters: 'tca', language: 'en' });
    expect(out.words).toEqual(expect.arrayContaining(['cat', 'act', 'tac']));
    expect(out.words).not.toContain('dog');
  });

  it('check_word reports validity', async () => {
    expect((await callTool('check_word', { word: 'cart', language: 'en' })).valid).toBe(true);
    expect((await callTool('check_word', { word: 'xyzzy', language: 'en' })).valid).toBe(false);
  });

  it('get_daily_puzzle returns a grid and a tagged play link without the answer', async () => {
    const out = await callTool('get_daily_puzzle', { language: 'en' });
    expect(out.grid.length).toBeGreaterThan(0);
    expect(out.playUrl).toContain('utm_source=mcp');
    expect(out.targetWord).toBeUndefined();
  });

  it('unknown tool and method yield JSON-RPC errors', async () => {
    const bad = await rpc({ jsonrpc: '2.0', id: 6, method: 'tools/call', params: { name: 'nope' } });
    expect(bad.data.error.code).toBe(-32602);
    const unk = await rpc({ jsonrpc: '2.0', id: 7, method: 'nope' });
    expect(unk.data.error.code).toBe(-32601);
  });

  it('notifications get 202 and GET is 405', async () => {
    expect((await rpc({ jsonrpc: '2.0', method: 'notifications/initialized' })).status).toBe(202);
    expect((await GET()).status).toBe(405);
  });
});
