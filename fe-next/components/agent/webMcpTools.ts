/**
 * WebMCP tools for the homepage (AgentReady AR-ACT-07). Each maps to a button the
 * homepage already offers: play multiplayer, open the daily challenge, join a
 * room by code. They only navigate; the person stays in control of the game.
 *
 * The API is a W3C Community Group draft, so everything is feature-detected:
 * `navigator.modelContext ?? document.modelContext`, then `registerTool` (per
 * tool, with an AbortSignal and/or a returned handle) or `provideContext`.
 */

export interface WebMcpToolResult {
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

export interface WebMcpTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: { readOnlyHint?: boolean };
  execute: (input: Record<string, unknown>) => Promise<WebMcpToolResult>;
}

interface ModelContextLike {
  registerTool?: (tool: WebMcpTool, options?: { signal?: AbortSignal }) => unknown;
  unregisterTool?: (name: string) => void;
  provideContext?: (context: { tools: WebMcpTool[] }) => void;
  clearContext?: () => void;
}

const ROOM_CODE_RE = /^[A-Z0-9]{4,8}$/;
const text = (t: string, isError = false): WebMcpToolResult => ({ content: [{ type: 'text', text: t }], ...(isError ? { isError } : {}) });

export function buildHomeWebMcpTools(locale: string, navigate: (href: string) => void): WebMcpTool[] {
  const go = (href: string, what: string) => {
    navigate(href);
    return text(`Opening ${what} at ${href}.`);
  };
  return [
    {
      name: 'start_multiplayer_game',
      description: 'Open the LexiClash multiplayer lobby, where the person creates a room and invites friends.',
      inputSchema: { type: 'object', properties: {} },
      execute: async () => go(`/${locale}/multiplayer`, 'the multiplayer lobby'),
    },
    {
      name: 'open_daily_challenge',
      description: "Open today's LexiClash daily challenge (Word Wheel, Word Hunt and bonus puzzles).",
      inputSchema: { type: 'object', properties: {} },
      execute: async () => go(`/${locale}/daily`, "today's daily challenge"),
    },
    {
      name: 'join_game',
      description: 'Join a friend’s or a class LexiClash room by its code (4 to 8 letters or digits).',
      inputSchema: {
        type: 'object',
        properties: { code: { type: 'string', description: 'Room or class code, e.g. AB12.' } },
        required: ['code'],
      },
      execute: async (input) => {
        const code = String(input?.code ?? '').trim().toUpperCase();
        if (!ROOM_CODE_RE.test(code)) return text('A room code is 4 to 8 letters or digits, e.g. AB12.', true);
        return go(`/${locale}/join/${code}`, `room ${code}`);
      },
    },
  ];
}

export function getModelContext(
  nav: unknown = typeof navigator !== 'undefined' ? navigator : undefined,
  doc: unknown = typeof document !== 'undefined' ? document : undefined,
): ModelContextLike | null {
  const fromNav = (nav as { modelContext?: ModelContextLike } | undefined)?.modelContext;
  const fromDoc = (doc as { modelContext?: ModelContextLike } | undefined)?.modelContext;
  return fromNav ?? fromDoc ?? null;
}

/** Registers the tools and returns the cleanup. A no-op where WebMCP is absent. */
export function registerWebMcpTools(mc: ModelContextLike | null, tools: WebMcpTool[]): () => void {
  if (!mc) return () => {};
  try {
    if (typeof mc.registerTool === 'function') {
      const controller = new AbortController();
      const handles = tools.map((tool) => mc.registerTool!(tool, { signal: controller.signal }));
      return () => {
        controller.abort();
        handles.forEach((h, i) => {
          const handle = h as { unregister?: () => void } | undefined;
          if (handle && typeof handle.unregister === 'function') handle.unregister();
          else mc.unregisterTool?.(tools[i].name);
        });
      };
    }
    if (typeof mc.provideContext === 'function') {
      mc.provideContext({ tools });
      return () => (mc.clearContext ? mc.clearContext() : mc.provideContext?.({ tools: [] }));
    }
  } catch {
    // A draft API that changed shape must never break the homepage.
  }
  return () => {};
}
