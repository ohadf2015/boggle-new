import type { Request, Response } from 'express';
import { seoContent } from '../app/[locale]/(home)/seoContent';

const ORIGIN = 'https://www.lexiclash.live';

const LOCALE_LINKS: Array<[string, string]> = [
  ['English', 'en'],
  ['עברית', 'he'],
  ['Svenska', 'sv'],
  ['日本語', 'ja'],
  ['Español', 'es'],
  ['Русский', 'ru'],
];

export function prefersMarkdown(accept: string | undefined): boolean {
  if (!accept) return false;
  let markdownQ = 0;
  let htmlQ = 0;
  for (const part of accept.split(',')) {
    const [type, ...params] = part.trim().toLowerCase().split(';');
    const qParam = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
    const q = qParam ? Number(qParam.slice(2)) : 1;
    if (Number.isNaN(q)) continue;
    if (type === 'text/markdown') markdownQ = Math.max(markdownQ, q);
    else if (type === 'text/html') htmlQ = Math.max(htmlQ, q);
  }
  return markdownQ > 0 && markdownQ >= htmlQ;
}

export function renderHomeMarkdown(): string {
  const { title, description, features, faq } = seoContent.en;
  return [
    `# ${title}`,
    '',
    description,
    '',
    `Play now: ${ORIGIN}/en`,
    '',
    '## Features',
    '',
    ...features.map((f) => `- ${f}`),
    '',
    '## Frequently asked questions',
    '',
    ...faq.flatMap(({ question, answer }) => [`### ${question}`, '', answer, '']),
    '## Languages',
    '',
    ...LOCALE_LINKS.map(([name, code]) => `- [${name}](${ORIGIN}/${code})`),
    '',
    `More for crawlers and agents: [llms.txt](${ORIGIN}/llms.txt), [llms-full.txt](${ORIGIN}/llms-full.txt), [sitemap](${ORIGIN}/sitemap.xml)`,
    '',
    '## For AI agents',
    '',
    `- [MCP server](${ORIGIN}/mcp): public, read-only Model Context Protocol server over Streamable HTTP (no sign-in). Server card: ${ORIGIN}/mcp/server-card`,
    `- [AI catalog](${ORIGIN}/.well-known/ai-catalog.json): every agent-facing resource on this site`,
    '',
  ].join('\n');
}

/** Explicit markdown mirror of the English homepage, advertised by the homepage `Link` header. */
const MARKDOWN_MIRROR_PATH = '/index.md';

export function handleHomeMarkdown(req: Request, res: Response, pathname: string | null): boolean {
  const mirror = pathname === MARKDOWN_MIRROR_PATH;
  if (pathname !== '/' && pathname !== '/en' && !mirror) return false;
  if (!mirror) res.vary('Accept');
  if (req.headers.host?.toLowerCase() === 'lexiclash.live') return false;
  if (!mirror && !prefersMarkdown(req.headers.accept)) return false;
  res
    .status(200)
    .type('text/markdown; charset=utf-8')
    .setHeader('Cache-Control', 'public, max-age=300');
  res.send(renderHomeMarkdown());
  return true;
}
