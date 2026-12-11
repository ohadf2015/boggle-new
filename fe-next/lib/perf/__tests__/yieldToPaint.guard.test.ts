import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * First tap on /he was a ~550ms pointerdown inside the React chunk
 * (4bd1b696). These three setStates flushed on that event and mounted
 * AuthModal, the signup modal, and GSI before paint. They must yield.
 */
const root = join(__dirname, '../../..');

describe('first-tap setState yields to paint (guard)', () => {
  it('landing auth gate notifies after yieldToPaint, not inside the pointerdown turn', () => {
    const src = readFileSync(join(root, 'lib/auth/landingAuthGate.ts'), 'utf8');
    expect(src).toContain('yieldToPaint');
    expect(src).toMatch(/yieldToPaint\(\(\) => \{[\s\S]*open = true/);
  });

  it('music unlock sets the ref in the gesture and the React state after paint', () => {
    const src = readFileSync(join(root, 'contexts/MusicContext.tsx'), 'utf8');
    const sets = src.match(/setAudioUnlocked\(true\)/g) ?? [];
    const yielded = src.match(/yieldToPaint\(\(\) => setAudioUnlocked\(true\)\)/g) ?? [];
    expect(sets.length).toBeGreaterThan(0);
    expect(yielded.length).toBe(sets.length);
  });

  it('Google One Tap arms after paint on the landing', () => {
    const src = readFileSync(join(root, 'components/auth/GoogleOneTapInitializer.tsx'), 'utf8');
    expect(src).toContain('yieldToPaint(() => setLandingGsiArmed(true))');
  });

  it('landing sound bank is not built on the pointerdown turn', () => {
    const src = readFileSync(join(root, 'contexts/SoundEffectsContext.tsx'), 'utf8');
    expect(src).toContain('yieldToPaint(buildSounds)');
  });
});
