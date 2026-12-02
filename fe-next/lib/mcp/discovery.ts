/**
 * Pre-connection discovery for agents (AgentReady AR-ACT-04, AR-FIND-04):
 * the SEP-2127 MCP server card and the /.well-known/ai-catalog.json index.
 */

import { SUPPORTED_PROTOCOL_VERSIONS } from '@modelcontextprotocol/sdk/types.js';
import { DAILY_CARD_URI, MCP_INSTRUCTIONS } from './mcpServer';
import { MCP_TOOL_NAMES, TOOL_META } from './toolMeta';
import {
  HOME_MARKDOWN_PATH,
  LLMS_FULL_TXT_PATH,
  LLMS_TXT_PATH,
  MCP_SERVER_DESCRIPTION,
  MCP_SERVER_NAME,
  MCP_SERVER_TITLE,
  MCP_SERVER_VERSION,
  MCP_URL,
  OPENAPI_PATH,
  SERVER_CARD_MEDIA_TYPE,
  SERVER_CARD_URL,
  SITE_HOST,
  SITE_ORIGIN,
} from './siteInfo';

/** SEP-2127 card: identity, where to connect, and (for older readers) the tool list. */
export function buildServerCard() {
  return {
    $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
    name: MCP_SERVER_NAME,
    version: MCP_SERVER_VERSION,
    title: MCP_SERVER_TITLE,
    description: MCP_SERVER_DESCRIPTION,
    websiteUrl: `${SITE_ORIGIN}/`,
    icons: [{ src: `${SITE_ORIGIN}/icon-192.png`, mimeType: 'image/png', sizes: ['192x192'] }],
    remotes: [{ type: 'streamable-http', url: MCP_URL, supportedProtocolVersions: SUPPORTED_PROTOCOL_VERSIONS }],
    // Draft (SEP-1649) fields some hosts still read.
    serverInfo: { name: MCP_SERVER_NAME, title: MCP_SERVER_TITLE, version: MCP_SERVER_VERSION },
    transport: { type: 'streamable-http', endpoint: MCP_URL },
    authentication: { required: false },
    instructions: MCP_INSTRUCTIONS,
    tools: MCP_TOOL_NAMES.map((name) => ({ name, ...TOOL_META[name] })),
    resources: [{ uri: DAILY_CARD_URI, name: 'daily-challenge-card', mimeType: 'text/html;profile=mcp-app' }],
    documentationUrl: `${SITE_ORIGIN}${LLMS_TXT_PATH}`,
  };
}

interface CatalogEntry {
  identifier: string;
  type: string;
  url: string;
}

export function buildAiCatalog(): {
  specVersion: '1.0';
  host: { displayName: string; identifier: string };
  entries: CatalogEntry[];
} {
  const urn = (name: string) => `urn:air:${SITE_HOST}:${name}`;
  return {
    specVersion: '1.0',
    host: { displayName: 'LexiClash', identifier: `did:web:${SITE_HOST}` },
    entries: [
      { identifier: urn('mcp'), type: SERVER_CARD_MEDIA_TYPE, url: SERVER_CARD_URL },
      { identifier: urn('docs:llms-txt'), type: 'text/plain', url: `${SITE_ORIGIN}${LLMS_TXT_PATH}` },
      { identifier: urn('docs:llms-full-txt'), type: 'text/markdown', url: `${SITE_ORIGIN}${LLMS_FULL_TXT_PATH}` },
      { identifier: urn('docs:home-markdown'), type: 'text/markdown', url: `${SITE_ORIGIN}${HOME_MARKDOWN_PATH}` },
      { identifier: urn('api:chatgpt-reteach'), type: 'application/vnd.oai.openapi', url: `${SITE_ORIGIN}${OPENAPI_PATH}` },
    ],
  };
}

const DISCOVERY_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, If-None-Match',
  'Cache-Control': 'public, max-age=3600',
};

export function serverCardResponse(): Response {
  return new Response(JSON.stringify(buildServerCard()), {
    headers: { ...DISCOVERY_HEADERS, 'Content-Type': `${SERVER_CARD_MEDIA_TYPE}; charset=utf-8` },
  });
}

export function aiCatalogResponse(): Response {
  return new Response(JSON.stringify(buildAiCatalog()), {
    headers: { ...DISCOVERY_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

export function discoveryPreflight(): Response {
  return new Response(null, { status: 204, headers: DISCOVERY_HEADERS });
}
