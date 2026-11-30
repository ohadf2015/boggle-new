/**
 * URL plumbing for the agent-facing surfaces (AgentReady v2.0.1):
 * the MCP server at /mcp, its SEP-2127 card, the legacy .well-known cards,
 * the AI catalog, and the `Link` header that advertises them on the homepage.
 *
 * Plain .mjs, not .ts: next.config.mjs imports this at config-load time.
 * Paths must match lib/mcp/siteInfo.ts (__tests__/config/agentDiscovery.test.ts).
 *
 * Every layer in front of Next's rewrites has to pass these paths too:
 * lib/seo/nextHandleGate.ts (Express gate + proxy.ts) passes `mcp`, proxy.ts
 * skips locale negotiation for /mcp, and `.well-known` is a public dir.
 */

/** beforeFiles: /mcp must not reach the `[locale]` page tree. */
export const AGENT_BEFORE_FILES_REWRITES = [
  { source: '/mcp', destination: '/api/mcp' },
  { source: '/mcp/server-card', destination: '/api/mcp/server-card' },
];

/** afterFiles, like the AASA rewrite: no public/ file shadows these. */
export const AGENT_AFTER_FILES_REWRITES = [
  { source: '/.well-known/ai-catalog.json', destination: '/api/.well-known/ai-catalog' },
  { source: '/.well-known/mcp/server-card.json', destination: '/api/mcp/server-card' },
  { source: '/.well-known/mcp.json', destination: '/api/mcp/server-card' },
];

const AI_CATALOG_LINK = '</.well-known/ai-catalog.json>; rel="ai-catalog"';
const LLMS_LINK = '</llms.txt>; rel="alternate"; type="text/plain"; title="llms.txt"';
const MCP_CARD_LINK = '</mcp/server-card>; rel="service-desc"; type="application/mcp-server-card+json"';
/** Only the English homepage has a markdown mirror (server/markdownHome.ts). */
const MARKDOWN_LINK = '</index.md>; rel="alternate"; type="text/markdown"';

const HOME_LINKS = [AI_CATALOG_LINK, LLMS_LINK, MCP_CARD_LINK].join(', ');
const EN_HOME_LINKS = [AI_CATALOG_LINK, MARKDOWN_LINK, LLMS_LINK, MCP_CARD_LINK].join(', ');

export const AGENT_DISCOVERY_HEADERS = [
  { source: '/', headers: [{ key: 'Link', value: EN_HOME_LINKS }] },
  { source: '/en', headers: [{ key: 'Link', value: EN_HOME_LINKS }] },
  { source: '/:locale(he|sv|ja|es|ru)', headers: [{ key: 'Link', value: HOME_LINKS }] },
];
