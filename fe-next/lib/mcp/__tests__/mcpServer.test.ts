import { describe, it, expect, vi } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createLexiClashMcpServer, MCP_TOOL_NAMES, DAILY_CARD_URI, MCP_APP_MIME_TYPE } from '../mcpServer';

async function connect(checkWord = vi.fn(async () => ({ isValid: true, source: 'dictionary' }))) {
  const server = createLexiClashMcpServer({ checkWord, now: () => new Date('2026-11-30T12:00:00Z') });
  const client = new Client({ name: 'test', version: '1.0.0' });
  const [a, b] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(a), client.connect(b)]);
  return { client, checkWord };
}

function textOf(result: { content?: unknown }): string {
  const content = result.content as Array<{ type: string; text?: string }>;
  return content.filter((c) => c.type === 'text').map((c) => c.text).join('\n');
}

describe('LexiClash MCP server', () => {
  it('lists only read-only tools', async () => {
    const { client } = await connect();
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([...MCP_TOOL_NAMES].sort());
    for (const tool of tools) {
      expect(tool.annotations?.readOnlyHint, tool.name).toBe(true);
      expect(tool.annotations?.destructiveHint, tool.name).toBe(false);
      expect(tool.description && tool.description.length > 20, tool.name).toBe(true);
    }
  });

  it("returns today's daily challenge as text and structured content", async () => {
    const { client } = await connect();
    const result = await client.callTool({ name: 'get_daily_challenge', arguments: { locale: 'en' } });
    expect(result.isError).toBeFalsy();
    expect(textOf(result)).toContain('2026-11-30');
    expect((result.structuredContent as { date: string }).date).toBe('2026-11-30');
  });

  it('describes the game modes', async () => {
    const { client } = await connect();
    const result = await client.callTool({ name: 'get_game_modes', arguments: {} });
    expect(textOf(result)).toMatch(/Classic/);
  });

  it('checks a word through the injected dictionary', async () => {
    const { client, checkWord } = await connect(vi.fn(async () => ({ isValid: false, source: 'pending' })));
    const result = await client.callTool({ name: 'check_word', arguments: { word: 'Qzxv', language: 'en' } });
    expect(checkWord).toHaveBeenCalledWith('Qzxv', 'en');
    expect((result.structuredContent as { valid: boolean }).valid).toBe(false);
  });

  it('builds a join link and reports a bad code as a tool error', async () => {
    const { client } = await connect();
    const ok = await client.callTool({ name: 'get_play_links', arguments: { locale: 'es', room_code: 'ab12' } });
    expect(textOf(ok)).toContain('https://www.lexiclash.live/es/join/AB12');
    const bad = await client.callTool({ name: 'get_play_links', arguments: { room_code: '../x' } });
    expect(bad.isError).toBe(true);
  });

  it('builds reteach links without accepting student names', async () => {
    const { client } = await connect();
    const ok = await client.callTool({ name: 'build_reteach_links', arguments: { missed_words: ['habitat', 'erosion'] } });
    expect(ok.isError).toBeFalsy();
    expect(textOf(ok)).toContain('https://www.lexiclash.live/');
    const none = await client.callTool({ name: 'build_reteach_links', arguments: { missed_words: [] } });
    expect(none.isError).toBe(true);
  });

  it('ships an MCP Apps view for the daily challenge', async () => {
    const { client } = await connect();
    const { tools } = await client.listTools();
    const daily = tools.find((t) => t.name === 'get_daily_challenge');
    expect((daily?._meta as { ui?: { resourceUri?: string } })?.ui?.resourceUri).toBe(DAILY_CARD_URI);

    const { resources } = await client.listResources();
    expect(resources.find((r) => r.uri === DAILY_CARD_URI)?.mimeType).toBe(MCP_APP_MIME_TYPE);

    const read = await client.readResource({ uri: DAILY_CARD_URI });
    const html = (read.contents[0] as { text: string }).text;
    expect(read.contents[0].mimeType).toBe(MCP_APP_MIME_TYPE);
    expect(html).toContain('<!doctype html>');
    expect(html).toContain('2026-11-30');
    expect(html).toContain('ui/initialize');
  });
});
