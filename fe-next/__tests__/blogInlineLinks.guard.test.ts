import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { extractFaqFromSections } from '@/utils/seo/parseFaqProse';

const BLOG_DIR = join(process.cwd(), 'app/[locale]/blog');
const MARKDOWN_LINK = /\[[^\]\n]+\]\((?:https?:\/\/|\/)[^)\s]+\)/;
const RENDERS_LINKS = /<BlogSections\b[^>]*\blinkify(?!=\{false\})\b[^>]*>|<BlogProse\b/;

const read = (slug: string, file: string) => {
  const path = join(BLOG_DIR, slug, file);
  return existsSync(path) ? readFileSync(path, 'utf8') : '';
};
const showsRawMarkdown = (content: string, page: string) => MARKDOWN_LINK.test(content) && !RENDERS_LINKS.test(page);

const slugs = readdirSync(BLOG_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(join(BLOG_DIR, entry.name, 'content.ts')))
  .map((entry) => entry.name);

describe('blog inline links', () => {
  it('finds the articles', () => {
    expect(slugs.length).toBeGreaterThan(20);
  });

  it('catches an article with a link on a page that prints text as is', () => {
    const content = 'See [a study](https://doi.org/10.1000/x).';
    expect(showsRawMarkdown(content, '<BlogSections sections={content.sections} />')).toBe(true);
    expect(showsRawMarkdown(content, '<BlogSections sections={content.sections} linkify={false} />')).toBe(true);
    expect(showsRawMarkdown(content, '<BlogSections sections={content.sections} linkify />')).toBe(false);
    expect(showsRawMarkdown(content, '<p><BlogProse text={paragraph} /></p>')).toBe(false);
    expect(showsRawMarkdown('No links here.', '<p>{paragraph}</p>')).toBe(false);
  });

  it.each(slugs)('%s renders the links its text contains', (slug) => {
    const page = read(slug, 'PageClient.tsx') + read(slug, 'page.tsx');
    expect(showsRawMarkdown(read(slug, 'content.ts'), page), `${slug}: pass linkify to <BlogSections>`).toBe(false);
  });
});

describe('blog structured data', () => {
  it('gives FAQ schema the link label, not the markdown', () => {
    const content =
      'Do puzzles help?\nOne [2019 study](https://doi.org/10.1002/gps.5033) found a **link**, *not* proof.\n\n' +
      'Is [LexiClash](/en/daily) free?\nYes, it is free.';
    expect(extractFaqFromSections([{ title: 'FAQ', content }])).toEqual([
      { question: 'Do puzzles help?', answer: 'One 2019 study found a link, not proof.' },
      { question: 'Is LexiClash free?', answer: 'Yes, it is free.' },
    ]);
  });

  it.each(slugs)('%s keeps markdown out of its titles and FAQ schema', async (slug) => {
    const { contentByLocale } = await import(`../app/[locale]/blog/${slug}/content.ts`);
    for (const content of Object.values<{ title: string; subtitle?: string; sections?: { title?: string; content: string }[] }>(contentByLocale ?? {})) {
      const shown = [content.title, content.subtitle ?? '', ...(content.sections ?? []).map((s) => s.title ?? '')];
      expect(shown.filter((text) => MARKDOWN_LINK.test(text))).toEqual([]);
      if (content.sections) expect(JSON.stringify(extractFaqFromSections(content.sections))).not.toMatch(MARKDOWN_LINK);
    }
  });
});
