/**
 * /mcp is the MCP server (rewritten to /api/mcp in next.config beforeFiles).
 * The proxy must let it through untouched: a locale 307 to /en/mcp breaks every
 * MCP client (they POST and do not re-POST on a 307 to a page).
 */
import { describe, it, expect, vi } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('@supabase/ssr', () => ({
  createServerClient: vi.fn(() => ({
    auth: { getSession: vi.fn(async () => ({ data: { session: null }, error: null })) },
  })),
}));

const { proxy } = await import('../../proxy');

function req(path: string, method = 'POST') {
  return new NextRequest(`https://www.lexiclash.live${path}`, {
    method,
    headers: { 'user-agent': 'claude-code/1.0', 'accept-language': 'he' },
  });
}

describe('proxy and the MCP endpoint', () => {
  for (const path of ['/mcp', '/mcp/server-card']) {
    it(`passes ${path} without a locale redirect or rewrite`, async () => {
      const res = await proxy(req(path, path === '/mcp' ? 'POST' : 'GET'));
      expect(res.status).toBe(200);
      expect(res.headers.get('location')).toBeNull();
      expect(res.headers.get('x-middleware-rewrite')).toBeNull();
      expect(res.headers.get('x-middleware-next')).toBe('1');
    });
  }
});
