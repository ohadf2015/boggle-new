import { describe, it, expect } from 'vitest';
import type { Request, Response } from 'express';
import { handleHomeMarkdown, prefersMarkdown, renderHomeMarkdown } from '../markdownHome';

describe('prefersMarkdown', () => {
  it('accepts an explicit markdown request', () => {
    expect(prefersMarkdown('text/markdown')).toBe(true);
    expect(prefersMarkdown('text/markdown, text/html;q=0.8')).toBe(true);
  });
  it('leaves browsers and wildcards on HTML', () => {
    expect(prefersMarkdown(undefined)).toBe(false);
    expect(prefersMarkdown('text/html,application/xhtml+xml,*/*;q=0.8')).toBe(false);
    expect(prefersMarkdown('*/*')).toBe(false);
    expect(prefersMarkdown('text/markdown;q=0')).toBe(false);
    expect(prefersMarkdown('text/html, text/markdown;q=0.5')).toBe(false);
  });
});

describe('renderHomeMarkdown', () => {
  it('carries the homepage title and FAQ', () => {
    const md = renderHomeMarkdown();
    expect(md.startsWith('# LexiClash')).toBe(true);
    expect(md).toContain('### Is LexiClash free to play?');
  });
});

describe('renderHomeMarkdown agent links', () => {
  it('points agents at the MCP server and the AI catalog', () => {
    const md = renderHomeMarkdown();
    expect(md).toContain('https://www.lexiclash.live/mcp');
    expect(md).toContain('https://www.lexiclash.live/.well-known/ai-catalog.json');
  });
});

function fakeRes() {
  const sent: { status?: number; type?: string; body?: string } = {};
  const res = {
    vary: () => res,
    status: (code: number) => { sent.status = code; return res; },
    type: (t: string) => { sent.type = t; return res; },
    setHeader: () => res,
    send: (body: string) => { sent.body = body; return res; },
  };
  return { res: res as unknown as Response, sent };
}

describe('handleHomeMarkdown /index.md mirror', () => {
  it('serves the markdown home at /index.md without content negotiation', () => {
    const { res, sent } = fakeRes();
    const req = { headers: { host: 'www.lexiclash.live', accept: 'text/html' } } as unknown as Request;
    expect(handleHomeMarkdown(req, res, '/index.md')).toBe(true);
    expect(sent.status).toBe(200);
    expect(sent.type).toContain('text/markdown');
    expect(sent.body?.startsWith('# LexiClash')).toBe(true);
  });

  it('leaves / to HTML for browsers', () => {
    const { res } = fakeRes();
    const req = { headers: { host: 'www.lexiclash.live', accept: 'text/html' } } as unknown as Request;
    expect(handleHomeMarkdown(req, res, '/')).toBe(false);
  });
});
