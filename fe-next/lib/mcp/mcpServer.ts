/**
 * LexiClash MCP server (AgentReady AR-ACT-03 / AR-ACT-10, MCP Apps AR-ACT-05).
 *
 * Public and read-only: every tool reads public game info or builds links a
 * person opens. Nothing here writes, signs in, or touches player data.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { buildChatGptReteach } from '@/lib/education/chatgptReteach';
import { dailyChallengeInfo, gameModesInfo, playLinks } from './lexiclashTools';
import { renderDailyCardHtml } from './dailyCardView';
import { MCP_TOOL_NAMES, TOOL_META } from './toolMeta';
import { MCP_LOCALES, MCP_SERVER_NAME, MCP_SERVER_TITLE, MCP_SERVER_VERSION, SITE_ORIGIN } from './siteInfo';

export interface WordCheck {
  isValid: boolean;
  source: string;
}

export interface LexiClashMcpDeps {
  /** Same lookup the game uses (dictionary + community-approved words). */
  checkWord: (word: string, language: string) => Promise<WordCheck>;
  now?: () => Date;
}

export const DAILY_CARD_URI = 'ui://lexiclash/daily-challenge.html';
/** MCP Apps resource type (ext-apps RESOURCE_MIME_TYPE). */
export const MCP_APP_MIME_TYPE = 'text/html;profile=mcp-app';

export { MCP_TOOL_NAMES };

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;
const localeArg = z.enum(MCP_LOCALES).optional().describe('Site language: en, he, sv, ja, es or ru. Default en.');

function ok(data: object): CallToolResult {
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
    structuredContent: data as Record<string, unknown>,
  };
}

function fail(message: string): CallToolResult {
  return { content: [{ type: 'text', text: message }], isError: true };
}

export const MCP_INSTRUCTIONS =
  'LexiClash is a free browser word game (find words on a letter grid, alone or live with friends). ' +
  'These tools are read-only. Start with get_daily_challenge or get_game_modes; use get_play_links to hand the ' +
  'person a link to start or join a game. Games are played in the browser at ' +
  `${SITE_ORIGIN}; nothing here plays a turn or changes an account.`;

export function createLexiClashMcpServer(deps: LexiClashMcpDeps): McpServer {
  const now = deps.now ?? (() => new Date());
  const server = new McpServer(
    { name: MCP_SERVER_NAME, title: MCP_SERVER_TITLE, version: MCP_SERVER_VERSION, websiteUrl: SITE_ORIGIN },
    { instructions: MCP_INSTRUCTIONS },
  );

  server.registerTool(
    'get_daily_challenge',
    {
      ...TOOL_META.get_daily_challenge,
      inputSchema: { locale: localeArg },
      annotations: READ_ONLY,
      _meta: { ui: { resourceUri: DAILY_CARD_URI }, 'ui/resourceUri': DAILY_CARD_URI },
    },
    async ({ locale }) => ok(dailyChallengeInfo(locale, now())),
  );

  server.registerTool(
    'get_game_modes',
    {
      ...TOOL_META.get_game_modes,
      inputSchema: { locale: localeArg },
      annotations: READ_ONLY,
    },
    async ({ locale }) => ok(gameModesInfo(locale)),
  );

  server.registerTool(
    'check_word',
    {
      ...TOOL_META.check_word,
      inputSchema: {
        word: z.string().min(1).max(40).describe('The word to check.'),
        language: z.enum(MCP_LOCALES).optional().describe('Dictionary language. Default en.'),
      },
      annotations: READ_ONLY,
    },
    async ({ word, language }) => {
      const lang = language ?? 'en';
      const result = await deps.checkWord(word, lang);
      return ok({ word, language: lang, valid: result.isValid, source: result.source });
    },
  );

  server.registerTool(
    'get_play_links',
    {
      ...TOOL_META.get_play_links,
      inputSchema: {
        locale: localeArg,
        room_code: z.string().max(12).optional().describe('Optional room or class code to join, e.g. AB12.'),
      },
      annotations: READ_ONLY,
    },
    async ({ locale, room_code }) => {
      const links = playLinks(locale, room_code);
      return links.ok ? ok(links) : fail(links.error);
    },
  );

  server.registerTool(
    'build_reteach_links',
    {
      ...TOOL_META.build_reteach_links,
      inputSchema: {
        missed_words: z.array(z.string().max(32)).max(12).describe('Words the class missed (up to 12).'),
        lesson: z.string().max(80).optional().describe('Optional lesson name.'),
        locale: localeArg,
      },
      annotations: READ_ONLY,
    },
    async ({ missed_words, lesson, locale }) => {
      const result = buildChatGptReteach({ missed_words, lesson, locale, action: 'create' });
      return result.ok ? ok(result) : fail(result.error);
    },
  );

  server.registerResource(
    'daily-challenge-card',
    DAILY_CARD_URI,
    {
      title: "Today's LexiClash daily challenge",
      description: 'A card with the daily modes and the word of the day, with play buttons.',
      mimeType: MCP_APP_MIME_TYPE,
    },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: MCP_APP_MIME_TYPE, text: renderDailyCardHtml(dailyChallengeInfo('en', now())) }],
    }),
  );

  return server;
}
