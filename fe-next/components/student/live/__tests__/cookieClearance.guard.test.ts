import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';

const ROOT = resolve(__dirname, '../../../..');
const read = (file: string) => readFileSync(resolve(ROOT, file), 'utf8');

describe('full-viewport student surfaces stay clear of the cookie bar', () => {
  it('the join screen stops above it', () => {
    expect(read('components/education/join/JoinFlow.tsx')).toContain('bottom-[var(--cookie-consent-height,0px)]');
  });

  it('the academy map keeps its full height and only its bottom chrome is lifted, by transform, so the late bar moves nothing', () => {
    const hub = read('components/student/academy/AcademyHubView.tsx');
    expect(hub).not.toContain('bottom-[var(--cookie-consent-height,0px)]');
    expect(hub).toContain('-translate-y-[var(--cookie-consent-height,0px)]');
  });

  it('the no-class panel centred over the map rises by half the bar, as a transform, so the lifted dock never covers its button', () => {
    const hub = read('components/student/academy/AcademyHubView.tsx');
    expect(hub).toMatch(/noClass && \(\s*<div className="[^"]*-translate-y-\[calc\(var\(--cookie-consent-height,0px\)\/2\)\]/);
  });
});
