import { readFileSync } from 'fs';
import { resolve } from 'path';
import { describe, it, expect } from 'vitest';

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), 'utf8');

describe('landing mode cards link straight to the final URL', () => {
  it.each([
    'app/[locale]/play-boggle-online-free/page.tsx',
    'app/[locale]/words-with-friends-alternative/page.tsx',
    'components/landing/NativePageEnhancements.tsx',
  ])('%s never links the redirecting /singleplayer route', (rel) => {
    expect(read(rel)).not.toMatch(/href:\s*'singleplayer'/);
  });

  it('links the Solo card to /quick-play', () => {
    expect(read('app/[locale]/play-boggle-online-free/page.tsx')).toMatch(/href:\s*'quick-play'/);
  });
});
