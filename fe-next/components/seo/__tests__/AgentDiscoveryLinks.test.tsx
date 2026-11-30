import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { AgentDiscoveryLinks, HomeMarkdownAlternate } from '../AgentDiscoveryLinks';

describe('AgentDiscoveryLinks', () => {
  it('links the AI catalog, llms.txt and the MCP server card', () => {
    const html = renderToStaticMarkup(<AgentDiscoveryLinks />);
    expect(html).toContain('<link rel="ai-catalog" href="/.well-known/ai-catalog.json"/>');
    expect(html).toContain('href="/llms.txt"');
    expect(html).toMatch(/rel="service-desc" type="application\/mcp-server-card\+json" href="\/mcp\/server-card"/);
  });

  it('advertises the markdown mirror of the homepage', () => {
    const html = renderToStaticMarkup(<HomeMarkdownAlternate />);
    expect(html).toMatch(/rel="alternate" type="text\/markdown" href="\/index.md"/);
  });
});
