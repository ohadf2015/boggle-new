#!/usr/bin/env node
// Crawls the live sitemap and fails on what a content reviewer or Googlebot would hold against it.
// Usage: node scripts/seo/check-adsense-readiness.mjs [origin]
import { globSync, readFileSync } from 'node:fs';

const origin = (process.argv[2] ?? 'https://www.lexiclash.live').replace(/\/$/, '');
const SCRIPTS = { he: /[֐-׿]/g, ru: /[Ѐ-ӿ]/g, ja: /[぀-ヿ一-鿿]/g };
const STOPWORDS = {
  en: new Set('the and of to in is you for with that your this are on it can from each how word words game play'.split(' ')),
  es: new Set('el la de que y en los las para con una un por del es tu juego palabras se más al lo como'.split(' ')),
  sv: new Set('och att det som för med en ett på är du av till spel ord de vi har kan inte om'.split(' ')),
};
const MIN_WORDS = 150;
const APP_SCREENS = [
  ...readFileSync(new URL('../../lib/seo/appScreens.ts', import.meta.url), 'utf8')
    .match(/APP_SCREEN_PATHS = \[([\s\S]*?)\]/)[1]
    .matchAll(/'([^']+)'/g),
].map((m) => m[1]);
const isAppScreen = (pathname) => APP_SCREENS.includes(pathname.replace(/^\/[a-z]{2}(?=\/|$)/, '') || '/');

const attr = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`, 'i'))?.[1];
const tagWith = (html, re) => html.match(new RegExp(`<(?:meta|link)\\b[^>]*${re}[^>]*>`, 'i'))?.[0] ?? '';
const bodyText = (html) =>
  html
    .slice(html.indexOf('<body'))
    .replace(/<(script|style|svg|noscript|template)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[#\w]+;/g, ' ')
    .replace(/\s+/g, ' ');
const mainText = (html) => {
  const body = html.slice(html.indexOf('<body'));
  const main = body.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? body;
  return bodyText(`<body>${main.replace(/<(nav|header|footer)\b[\s\S]*?<\/\1>/gi, ' ')}`);
};
const isNoindex = (res, html) =>
  /noindex/i.test(`${attr(tagWith(html, 'name="robots"'), 'content') ?? ''} ${res.headers.get('x-robots-tag') ?? ''}`);
const count = (text, re) => text.match(re)?.length ?? 0;

export function languageProblem(locale, text) {
  const middle = text.slice(Math.floor(text.length * 0.1), Math.floor(text.length * 0.8));
  if (SCRIPTS[locale]) {
    const native = count(middle, SCRIPTS[locale]);
    const latin = count(middle, /[A-Za-z]/g);
    return latin > 200 && native / (native + latin) < 0.5 ? 'body is not in the page language' : null;
  }
  if (!STOPWORDS[locale] || locale === 'en') return null;
  const words = middle.toLowerCase().match(/\p{L}+/gu) ?? [];
  const hits = (set) => words.filter((w) => set.has(w)).length;
  return words.length > 60 && hits(STOPWORDS.en) > hits(STOPWORDS[locale]) * 1.2 ? 'body is not in the page language' : null;
}

async function check(url, listed) {
  const { pathname } = new URL(url);
  const res = await fetch(`${origin}${pathname}`, { redirect: 'manual', signal: AbortSignal.timeout(40_000) });
  if (res.status !== 200) return listed ? [`status ${res.status}`] : [];
  const html = await res.text();
  const noindex = isNoindex(res, html);
  if (noindex && !listed) return [];
  const problems = isAppScreen(pathname) ? ['app screen is listed or indexable'] : [];
  if (noindex) problems.push('noindex');
  const canonical = attr(tagWith(html, 'rel="canonical"'), 'href');
  if (canonical && canonical.replace(/\/$/, '') !== url.replace(/\/$/, '')) problems.push(`canonical is ${canonical}`);
  const locale = pathname.split('/')[1];
  const text = mainText(html);
  const words = locale === 'ja' ? count(text, SCRIPTS.ja) / 2 : count(text, /[\p{L}\p{N}]+/gu);
  if (words < MIN_WORDS) problems.push(`only ${Math.round(words)} words of main content`);
  const language = languageProblem(locale, text);
  if (language) problems.push(language);
  return problems;
}

const xml = await (await fetch(`${origin}/sitemap.xml`)).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (urls.length === 0) {
  console.error('No URLs found in the sitemap.');
  process.exit(1);
}
// A reviewer follows links, not the sitemap, so public routes left out of it meet the same bar unless noindex.
const listed = new Set(urls.map((u) => new URL(u).pathname));
const routes = globSync('**/page.tsx', { cwd: new URL('../../app/[locale]/', import.meta.url) })
  .map((file) => `/${file}`.replace(/\/page\.tsx$/, '').replace(/\/\([^)]+\)/g, ''))
  .filter((path) => !/\[|^\/(admin|dev)(\/|$)/.test(path));
const site = new URL(urls[0]).origin;
const unlisted = [...new Set([...routes, ...APP_SCREENS])]
  .flatMap((path) => ['en', 'he', 'sv', 'ja', 'es', 'ru'].map((locale) => `/${locale}${path}`))
  .filter((path) => !listed.has(path));
const queue = [...urls.map((url) => [url, true]), ...unlisted.map((path) => [`${site}${path}`, false])];
const failures = [];
await Promise.all(
  Array.from({ length: 16 }, async () => {
    for (let item = queue.shift(); item; item = queue.shift()) {
      const problems = await check(...item).catch((e) => [`fetch failed: ${e.message}`]);
      if (problems.length) failures.push(`${item[0]}  ${problems.join('; ')}`);
    }
  }),
);
console.log(failures.sort().join('\n'));
console.log(`${urls.length} sitemap URLs and ${unlisted.length} unlisted routes checked, ${failures.length} with problems.`);
process.exit(failures.length ? 1 : 0);
