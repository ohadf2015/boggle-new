import { describe, it, expect } from 'vitest';
import { buildAiCatalog, buildServerCard, serverCardResponse, aiCatalogResponse } from '../discovery';
import { MCP_TOOL_NAMES } from '../mcpServer';

describe('MCP server card (SEP-2127)', () => {
  it('names the server and where to connect over streamable HTTP', () => {
    const card = buildServerCard();
    expect(card.name).toBe('live.lexiclash/lexiclash');
    expect(card.remotes).toEqual([
      expect.objectContaining({ type: 'streamable-http', url: 'https://www.lexiclash.live/mcp' }),
    ]);
    expect(card.transport).toEqual({ type: 'streamable-http', endpoint: 'https://www.lexiclash.live/mcp' });
    expect(card.authentication).toEqual({ required: false });
  });

  it('lists every tool the server registers', () => {
    expect(buildServerCard().tools.map((t) => t.name).sort()).toEqual([...MCP_TOOL_NAMES].sort());
  });

  it('is served as JSON anyone may fetch', async () => {
    const res = serverCardResponse();
    expect(res.headers.get('content-type')).toContain('application/mcp-server-card+json');
    expect(res.headers.get('access-control-allow-origin')).toBe('*');
    expect((await res.json()).name).toBe('live.lexiclash/lexiclash');
  });
});

describe('AI catalog', () => {
  it('lists the MCP card, llms.txt, the markdown home and the OpenAPI file', () => {
    const catalog = buildAiCatalog();
    expect(catalog.specVersion).toBe('1.0');
    expect(catalog.host).toEqual({ displayName: 'LexiClash', identifier: 'did:web:lexiclash.live' });
    const byType = Object.fromEntries(catalog.entries.map((e) => [e.identifier, e]));
    expect(byType['urn:air:lexiclash.live:mcp']).toEqual({
      identifier: 'urn:air:lexiclash.live:mcp',
      type: 'application/mcp-server-card+json',
      url: 'https://www.lexiclash.live/mcp/server-card',
    });
    const urls = catalog.entries.map((e) => e.url);
    expect(urls).toEqual(
      expect.arrayContaining([
        'https://www.lexiclash.live/llms.txt',
        'https://www.lexiclash.live/llms-full.txt',
        'https://www.lexiclash.live/index.md',
        'https://www.lexiclash.live/api/chatgpt/openapi.yaml',
      ]),
    );
  });

  it('is served as JSON with CORS', async () => {
    const res = aiCatalogResponse();
    expect(res.headers.get('content-type')).toContain('application/json');
    expect(res.headers.get('access-control-allow-origin')).toBe('*');
    expect((await res.json()).specVersion).toBe('1.0');
  });
});
