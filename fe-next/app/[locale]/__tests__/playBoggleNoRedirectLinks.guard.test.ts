/**
 * /en/play-boggle-online-free linked its Solo card to /singleplayer, a retired
 * route that 308s to /quick-play (lib/seo/retiredModeRedirects.mjs). Every click
 * paid an extra hop and the site audit flagged it as a redirecting internal link.
 */
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { describe, it, expect } from 'vitest';

describe('play-boggle-online-free — links go straight to the final URL', () => {
  it('links the Solo card to /quick-play, not the redirecting /singleplayer', () => {
    // Given the landing page source
    const src = readFileSync(resolve(process.cwd(), 'app/[locale]/play-boggle-online-free/page.tsx'), 'utf8');
    // Then no mode card names the retired solo route, and the Solo card names its final URL
    expect(src).not.toMatch(/href:\s*'singleplayer'/);
    expect(src).toMatch(/href:\s*'quick-play'/);
  });
});
