import { describe, it, expect, vi, afterEach } from 'vitest';
import { challengeOpenedCaptureBody, sendChallengeOpened } from '../challengeOpenBeacon';

describe('challengeOpenedCaptureBody', () => {
  it('is a cookieless capture the opted-out SDK cannot drop', () => {
    const body = JSON.parse(challengeOpenedCaptureBody({
      apiKey: 'phc_test',
      distinctId: 'open-1',
      mode: 'classic',
      seed: 'seed-x',
      score: 420,
      scorePct: 100,
      source: 'link',
      host: 'www.lexiclash.live',
      currentUrl: 'https://www.lexiclash.live/en/quick-play?cseed=seed-x',
    }));
    expect(body.event).toBe('challenge_opened');
    expect(body.api_key).toBe('phc_test');
    expect(body.distinct_id).toBe('open-1');
    expect(body.properties).toMatchObject({
      mode: 'classic',
      seed: 'seed-x',
      score: 420,
      score_pct: 100,
      source: 'link',
      surface: 'quick_play',
      $host: 'www.lexiclash.live',
      $current_url: 'https://www.lexiclash.live/en/quick-play?cseed=seed-x',
      $process_person_profile: false,
    });
  });
});

describe('sendChallengeOpened', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('beacons to the first-party proxy so an unconsented open still lands', () => {
    vi.stubEnv('NEXT_PUBLIC_POSTHOG_KEY', 'phc_test');
    const beacon = vi.fn(() => true);
    vi.stubGlobal('window', {
      location: { hostname: 'www.lexiclash.live', href: 'https://www.lexiclash.live/en/quick-play?cseed=seed-x' },
    });
    vi.stubGlobal('navigator', { sendBeacon: beacon });
    vi.stubGlobal('crypto', { randomUUID: () => 'open-1' });

    sendChallengeOpened({ mode: 'classic', seed: 'seed-x', score: 420, scorePct: 100, source: 'link' });

    expect(beacon).toHaveBeenCalledTimes(1);
    expect(beacon.mock.calls[0][0]).toBe('/lcx/capture/');
    const raw = beacon.mock.calls[0][1] as Blob;
    expect(raw).toBeInstanceOf(Blob);
  });
});
