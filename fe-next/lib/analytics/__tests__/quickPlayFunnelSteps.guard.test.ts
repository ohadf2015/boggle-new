// Guard: the funnel verification module must stay in sync with the shipped
// instrumentation — if QuickPlayHub's bail steps or the growth:* twins drift,
// the PostHog queries silently measure the wrong funnel.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { QUICK_PLAY_BAIL_STEPS, QUICK_PLAY_FUNNEL_EVENT_NAMES } from '../quickPlayFunnel';

const feNext = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const hubSource = readFileSync(join(feNext, 'components', 'quick-play', 'QuickPlayHub.tsx'), 'utf8');
const eventsCoreSource = readFileSync(join(feNext, 'utils', 'growthTracking', 'eventsCore.ts'), 'utf8');

describe('quickPlayFunnel constants vs instrumentation', () => {
  it('every bail step in the module exists in the QuickPlayHub QuickPlayBailStep type', () => {
    const typeMatch = hubSource.match(/type QuickPlayBailStep = ([^;]+);/);
    expect(typeMatch, 'QuickPlayBailStep type not found in QuickPlayHub.tsx').toBeTruthy();
    for (const step of QUICK_PLAY_BAIL_STEPS) {
      expect(typeMatch![1]).toContain(`'${step}'`);
    }
  });

  it('every funnel event name in the module exists in the growth event union', () => {
    for (const name of Object.values(QUICK_PLAY_FUNNEL_EVENT_NAMES)) {
      if (name === 'quick_play_bail') continue; // raw capture, not a growth:* twin
      expect(eventsCoreSource).toContain(`'${name.replace('growth:', '')}'`);
    }
    expect(hubSource).toContain("'quick_play_bail'");
  });
});
