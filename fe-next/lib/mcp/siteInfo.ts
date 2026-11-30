/**
 * Where LexiClash's agent-facing surfaces live (AgentReady v2.0.1).
 *
 * One source for the MCP endpoint, its SEP-2127 server card, the AI catalog and
 * the discovery files, so the card, the catalog, next.config and the page head
 * can never name different URLs.
 */

/** Canonical origin: the apex 301s to www (server/middleware.ts wwwRedirect). */
export const SITE_ORIGIN = 'https://www.lexiclash.live';
/** The brand host, used for identifiers that name the site rather than a URL. */
export const SITE_HOST = 'lexiclash.live';

export const MCP_PATH = '/mcp';
export const MCP_URL = `${SITE_ORIGIN}${MCP_PATH}`;
/** SEP-2127 reserves `<streamable-http-url>/server-card`. */
export const SERVER_CARD_PATH = `${MCP_PATH}/server-card`;
export const SERVER_CARD_URL = `${SITE_ORIGIN}${SERVER_CARD_PATH}`;
export const SERVER_CARD_MEDIA_TYPE = 'application/mcp-server-card+json';

export const AI_CATALOG_PATH = '/.well-known/ai-catalog.json';
/** Legacy card locations at the origin root (RFC 8615), served from the same handler. */
export const LEGACY_SERVER_CARD_PATHS = ['/.well-known/mcp/server-card.json', '/.well-known/mcp.json'] as const;

export const LLMS_TXT_PATH = '/llms.txt';
export const LLMS_FULL_TXT_PATH = '/llms-full.txt';
/** English homepage as markdown (server/markdownHome.ts). */
export const HOME_MARKDOWN_PATH = '/index.md';
export const OPENAPI_PATH = '/api/chatgpt/openapi.yaml';

export const MCP_SERVER_NAME = 'live.lexiclash/lexiclash';
export const MCP_SERVER_TITLE = 'LexiClash';
export const MCP_SERVER_VERSION = '1.0.0';
export const MCP_SERVER_DESCRIPTION =
  'Free multiplayer word game in six languages. Public, read-only MCP server with no authentication: ' +
  "today's daily challenge and word of the day, game modes and rules, word checks against the game dictionary, " +
  'links to start or join a game, and classroom reteach links for missed words.';

export const MCP_LOCALES = ['en', 'he', 'sv', 'ja', 'es', 'ru'] as const;
export type McpLocale = (typeof MCP_LOCALES)[number];
