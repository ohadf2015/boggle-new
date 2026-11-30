/**
 * Public, read-only MCP server (AgentReady AR-ACT-03 / AR-ACT-10).
 * Served at /mcp (next.config rewrite) and /api/mcp. Stateless Streamable HTTP;
 * see lib/mcp/mcpHttp.ts. No auth, no writes, no personal data.
 */

import { NextRequest } from 'next/server';
import { checkApiRateLimit, rateLimitResponse } from '@/lib/apiRateLimit';
import { handleMcpRequest } from '@/lib/mcp/mcpHttp';
import type { WordCheck } from '@/lib/mcp/mcpServer';
import { POST as validateWordPost } from '../validate-word/route';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// An agent session is a handful of calls; this leaves room for a school NAT.
const RATE_LIMIT = { maxRequests: 120, windowMs: 60_000, blockDurationMs: 300_000 };

/** The game's own word check (dictionary + community words), called in-process. */
async function checkWord(word: string, language: string): Promise<WordCheck> {
  const res = await validateWordPost(
    new NextRequest('http://internal/api/validate-word', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ word, language }),
    }),
  );
  const body = (await res.json()) as { isValid?: boolean; source?: string };
  return { isValid: body.isValid === true, source: body.source ?? 'unknown' };
}

async function handle(request: NextRequest): Promise<Response> {
  if (request.method !== 'OPTIONS') {
    const limit = checkApiRateLimit(request, 'mcp', RATE_LIMIT);
    if (!limit.success) return rateLimitResponse(limit);
  }
  return handleMcpRequest(request, { checkWord });
}

export const POST = handle;
export const GET = handle;
export const DELETE = handle;
export const OPTIONS = handle;
