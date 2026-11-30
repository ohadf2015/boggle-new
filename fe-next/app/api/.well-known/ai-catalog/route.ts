/**
 * AI catalog (AgentReady AR-FIND-04), served at /.well-known/ai-catalog.json
 * through a next.config rewrite: every agent-facing resource LexiClash ships.
 */

import { aiCatalogResponse, discoveryPreflight } from '@/lib/mcp/discovery';

export const dynamic = 'force-static';

export function GET(): Response {
  return aiCatalogResponse();
}

export function OPTIONS(): Response {
  return discoveryPreflight();
}
