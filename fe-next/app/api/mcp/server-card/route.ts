/**
 * MCP server card (SEP-2127) at its reserved location, <streamable-http-url>/server-card.
 * Served at /mcp/server-card and, for older readers, /.well-known/mcp/server-card.json
 * and /.well-known/mcp.json (next.config rewrites).
 */

import { discoveryPreflight, serverCardResponse } from '@/lib/mcp/discovery';

export const dynamic = 'force-static';

export function GET(): Response {
  return serverCardResponse();
}

export function OPTIONS(): Response {
  return discoveryPreflight();
}
