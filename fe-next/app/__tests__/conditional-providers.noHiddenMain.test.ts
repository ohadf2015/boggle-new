/**
 * AgentReady AR-READ-01: the page must be readable in the first HTML.
 *
 * EssentialProviders wraps every [locale] page. When its next/dynamic call had a
 * `loading` option, next/dynamic put it in a Suspense boundary; the lazy chunk
 * suspended during SSR and React streamed the whole <main> late, inside
 * <div hidden id="S:0">. Text-only readers skip hidden content, so the homepage
 * read as 4 words to AI agents and Growth Radar's audit. Keep the split, drop the
 * boundary.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = readFileSync(join(__dirname, '..', 'conditional-providers.tsx'), 'utf8');

function dynamicCallFor(importPath: string): string {
  const at = SOURCE.indexOf(`import('${importPath}')`);
  expect(at, `${importPath} is loaded with next/dynamic`).toBeGreaterThan(-1);
  const start = SOURCE.lastIndexOf('nextDynamic(', at);
  const end = SOURCE.indexOf(');', at);
  return SOURCE.slice(start, end);
}

describe('EssentialProviders never streams the page into a hidden div', () => {
  it('loads EssentialProviders without a loading fallback, so no Suspense boundary wraps every page', () => {
    expect(dynamicCallFor('./essential-providers')).not.toMatch(/\bloading\s*:/);
  });

  it('keeps ssr on (ssr:false would client-render the whole page)', () => {
    expect(dynamicCallFor('./essential-providers')).not.toMatch(/\bssr\s*:\s*false/);
  });
});
