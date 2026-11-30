/**
 * API Route: /api/mcp
 * Public, read-only, stateless MCP server (JSON-RPC 2.0 over HTTP POST) so AI agents
 * can use LexiClash: solve letters, check a word, fetch today's daily board.
 * Tools reuse /api/word-solver; the daily answer is never returned.
 */

import { NextRequest, NextResponse } from 'next/server';
import { checkApiRateLimit, rateLimitResponse } from '@/lib/apiRateLimit';
import { generateDailyPuzzle, getDailyChallengeDate } from '@/utils/dailyChallenge';
import type { Language } from '@/types';
import { POST as solverPost } from '../word-solver/route';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const LANGUAGES = ['en', 'es', 'he', 'sv', 'ja', 'ru'] as const;
const PROTOCOL_VERSION = '2025-03-26';
const SITE = 'https://www.lexiclash.live';

const RATE_LIMIT_CONFIG = { maxRequests: 30, windowMs: 60000, blockDurationMs: 300000 };

const languageSchema = { type: 'string', enum: [...LANGUAGES], default: 'en' };

const TOOLS = [
  {
    name: 'solve_board',
    description:
      'Find every dictionary word that can be built from a set of letters (use ? or _ for blank tiles). Max 20 letters, up to 500 results, longest first.',
    inputSchema: {
      type: 'object',
      properties: {
        letters: { type: 'string', description: 'Available letters, e.g. "tcaer"' },
        language: languageSchema,
        pattern: { type: 'string', description: 'Optional pattern, letters and _ for unknown spots, e.g. "c_t"' },
      },
      required: ['letters'],
    },
  },
  {
    name: 'check_word',
    description: 'Check whether a word is in the LexiClash dictionary for a language.',
    inputSchema: {
      type: 'object',
      properties: { word: { type: 'string' }, language: languageSchema },
      required: ['word'],
    },
  },
  {
    name: 'get_daily_puzzle',
    description:
      "Get today's shared Daily Challenge letter grid (same for every player). The hidden target word is not revealed. Returns a link to play it.",
    inputSchema: { type: 'object', properties: { language: languageSchema } },
  },
];

type JsonObject = Record<string, unknown>;

class RpcError extends Error {
  constructor(
    public code: number,
    message: string,
  ) {
    super(message);
  }
}

function pickLanguage(value: unknown): (typeof LANGUAGES)[number] {
  return (LANGUAGES as readonly string[]).includes(value as string) ? (value as (typeof LANGUAGES)[number]) : 'en';
}

async function solve(request: NextRequest, body: JsonObject) {
  // Forward the caller's headers so word-solver's per-IP limiter sees the real client.
  const res = await solverPost(
    new NextRequest(new URL('/api/word-solver', request.url), {
      method: 'POST',
      headers: request.headers,
      body: JSON.stringify(body),
    }),
  );
  const data = await res.json();
  if (!res.ok) throw new RpcError(-32602, typeof data?.error === 'string' ? data.error : 'Solver failed');
  return data as { words: string[]; total: number; capped?: boolean };
}

async function callTool(request: NextRequest, name: string, args: JsonObject): Promise<unknown> {
  const language = pickLanguage(args.language);
  switch (name) {
    case 'solve_board': {
      const { words, total, capped } = await solve(request, {
        letters: typeof args.letters === 'string' ? args.letters : '',
        language,
        pattern: args.pattern,
      });
      return { language, words, total, capped: Boolean(capped) };
    }
    case 'check_word': {
      const word = typeof args.word === 'string' ? args.word.trim() : '';
      if (word.length < 2 || word.length > 20) throw new RpcError(-32602, 'word must be 2-20 characters');
      // An exact pattern matches the word only if it is in the dictionary.
      const { total } = await solve(request, { letters: '', language, pattern: word });
      return { word, language, valid: total > 0 };
    }
    case 'get_daily_puzzle': {
      const date = getDailyChallengeDate();
      const puzzle = generateDailyPuzzle(date, language as Language);
      return {
        date,
        language,
        puzzleNumber: puzzle.puzzleNumber,
        grid: puzzle.grid,
        playUrl: `${SITE}/${language}/daily?utm_source=mcp&utm_medium=agent&utm_campaign=daily_puzzle`,
      };
    }
    default:
      throw new RpcError(-32602, `Unknown tool: ${name}`);
  }
}

async function handle(request: NextRequest, msg: JsonObject): Promise<JsonObject | null> {
  const id = (msg.id ?? null) as string | number | null;
  if (msg.id === undefined) return null; // notification
  try {
    switch (msg.method) {
      case 'initialize':
        return {
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: PROTOCOL_VERSION,
            capabilities: { tools: {} },
            serverInfo: { name: 'lexiclash', version: '1.0.0' },
          },
        };
      case 'ping':
        return { jsonrpc: '2.0', id, result: {} };
      case 'tools/list':
        return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
      case 'tools/call': {
        const params = (msg.params ?? {}) as JsonObject;
        const out = await callTool(request, String(params.name ?? ''), (params.arguments ?? {}) as JsonObject);
        return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(out) }] } };
      }
      default:
        throw new RpcError(-32601, `Method not found: ${String(msg.method)}`);
    }
  } catch (error) {
    if (error instanceof RpcError) return { jsonrpc: '2.0', id, error: { code: error.code, message: error.message } };
    console.error('[mcp] Error:', error);
    return { jsonrpc: '2.0', id, error: { code: -32603, message: 'Internal error' } };
  }
}

export async function POST(request: NextRequest) {
  const rateLimit = checkApiRateLimit(request, 'mcp', RATE_LIMIT_CONFIG);
  if (!rateLimit.success) return rateLimitResponse(rateLimit);

  let parsed: unknown;
  try {
    parsed = await request.json();
  } catch {
    return NextResponse.json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, { status: 400 });
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return NextResponse.json({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid request' } }, { status: 400 });
  }
  const response = await handle(request, parsed as JsonObject);
  if (!response) return new NextResponse(null, { status: 202 });
  return NextResponse.json(response);
}

export async function GET() {
  return NextResponse.json({ error: 'Use POST with JSON-RPC 2.0 (MCP)' }, { status: 405, headers: { Allow: 'POST' } });
}
