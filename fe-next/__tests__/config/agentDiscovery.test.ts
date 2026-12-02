/**
 * The agent-facing URLs have to line up across next.config, the MCP lib and
 * the page head: an MCP card that names /mcp is useless if /mcp 404s.
 */
import { describe, it, expect, vi } from 'vitest';
import {
  AI_CATALOG_PATH,
  HOME_MARKDOWN_PATH,
  LEGACY_SERVER_CARD_PATHS,
  MCP_PATH,
  SERVER_CARD_PATH,
} from '@/lib/mcp/siteInfo';

vi.mock('@sentry/nextjs', () => ({
  withSentryConfig: (config: unknown) => config,
  init: vi.fn(),
  captureException: vi.fn(),
  captureMessage: vi.fn(),
}));

type Rule = { source: string; destination: string };
const nextConfig = (await import('../../next.config.mjs')).default as {
  rewrites: () => Promise<{ beforeFiles: Rule[]; afterFiles: Rule[] }>;
  headers: () => Promise<Array<{ source: string; headers: Array<{ key: string; value: string }> }>>;
  redirects: () => Promise<Rule[]>;
};

describe('agent discovery routing', () => {
  it('rewrites /mcp and its card to the API routes before the page tree', async () => {
    const { beforeFiles } = await nextConfig.rewrites();
    expect(beforeFiles).toEqual(
      expect.arrayContaining([
        { source: MCP_PATH, destination: '/api/mcp' },
        { source: SERVER_CARD_PATH, destination: '/api/mcp/server-card' },
      ]),
    );
  });

  it('serves the AI catalog and the legacy card paths from route handlers', async () => {
    const { afterFiles } = await nextConfig.rewrites();
    expect(afterFiles).toContainEqual({ source: AI_CATALOG_PATH, destination: '/api/.well-known/ai-catalog' });
    for (const source of LEGACY_SERVER_CARD_PATHS) {
      expect(afterFiles).toContainEqual({ source, destination: '/api/mcp/server-card' });
    }
  });

  it('no redirect catches /mcp first (redirects run before rewrites)', async () => {
    const redirects = await nextConfig.redirects();
    const hits = redirects.filter((r) => r.source === '/mcp' || r.source.startsWith('/:path') && !r.source.includes('lexiclash'));
    expect(hits.filter((r) => !('has' in r))).toEqual([]);
  });

  it('advertises the catalog, llms.txt and the markdown mirror in the homepage Link header', async () => {
    const rules = await nextConfig.headers();
    const link = (source: string) =>
      rules.find((r) => r.source === source)?.headers.find((h) => h.key === 'Link')?.value ?? '';
    for (const source of ['/', '/en']) {
      expect(link(source)).toContain(`<${AI_CATALOG_PATH}>; rel="ai-catalog"`);
      expect(link(source)).toContain(`<${HOME_MARKDOWN_PATH}>; rel="alternate"; type="text/markdown"`);
      expect(link(source)).toContain('</llms.txt>');
    }
    expect(link('/:locale(he|sv|ja|es|ru)')).toContain('rel="ai-catalog"');
    expect(link('/:locale(he|sv|ja|es|ru)')).not.toContain('text/markdown');
  });
});
