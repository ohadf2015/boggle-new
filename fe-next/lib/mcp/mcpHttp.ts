/**
 * Stateless Streamable HTTP for the LexiClash MCP server.
 *
 * Each POST gets its own server + transport and a plain JSON answer: no
 * sessions to keep in memory across Railway instances, no SSE stream to hold
 * open. GET (server-initiated stream) and DELETE (session end) answer 405, as
 * the transport spec allows for a server without them.
 */

import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { createLexiClashMcpServer, type LexiClashMcpDeps } from './mcpServer';

/** Tool arguments are tiny; refuse anything larger before parsing. */
const MAX_BODY_BYTES = 64 * 1024;

export const MCP_CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id, Last-Event-ID',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id, Mcp-Protocol-Version',
  'Access-Control-Max-Age': '86400',
};

function withCors(res: Response): Response {
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(MCP_CORS_HEADERS)) headers.set(k, v);
  headers.set('Cache-Control', 'no-store');
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

function methodNotAllowed(): Response {
  return withCors(
    new Response(
      JSON.stringify({
        jsonrpc: '2.0',
        error: { code: -32000, message: 'Method not allowed. This stateless server accepts POST only.' },
        id: null,
      }),
      { status: 405, headers: { 'Content-Type': 'application/json', Allow: 'POST, OPTIONS' } },
    ),
  );
}

export async function handleMcpRequest(request: Request, deps: LexiClashMcpDeps): Promise<Response> {
  if (request.method === 'OPTIONS') return withCors(new Response(null, { status: 204 }));
  if (request.method !== 'POST') return methodNotAllowed();

  const server = createLexiClashMcpServer(deps);
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
    maxRequestBodySize: MAX_BODY_BYTES,
  });
  try {
    await server.connect(transport);
    return withCors(await transport.handleRequest(request));
  } finally {
    // JSON mode resolves only after the reply is complete, so closing here is safe
    // and frees the per-request server.
    await transport.close().catch(() => undefined);
    await server.close().catch(() => undefined);
  }
}
