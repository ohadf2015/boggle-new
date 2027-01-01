import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOTS = ['app/[locale]/blog', 'app/[locale]/guides'].map((r) => path.join(process.cwd(), r));
const pages = ROOTS.flatMap((root) =>
  fs
    .readdirSync(root)
    .map((slug) => path.join(root, slug))
    .filter((dir) => fs.existsSync(path.join(dir, 'content.ts')) && fs.existsSync(path.join(dir, 'PageClient.tsx'))),
);

type Article = { title: string; heading?: string };

describe('article headings that differ from the frozen title', () => {
  it.each(pages.map((dir) => [path.basename(dir), dir]))('%s shows its heading in the H1', async (_slug, dir) => {
    const { contentByLocale } = (await import(path.join(dir, 'content.ts'))) as { contentByLocale?: Record<string, Article> };
    const articles = Object.entries(contentByLocale ?? {});
    if (!articles.some(([, a]) => a.heading !== undefined)) return;

    expect(fs.readFileSync(path.join(dir, 'PageClient.tsx'), 'utf8')).toContain('content.heading ?? content.title');
    for (const [locale, a] of articles) expect(a.heading?.trim(), `${locale} heading`).toBeTruthy();
  });
});
