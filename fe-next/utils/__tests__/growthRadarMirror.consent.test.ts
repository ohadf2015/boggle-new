import { afterEach, describe, expect, it, vi } from 'vitest';
import { mirrorGrowthEvent, __resetGrowthRadarMirrorForTests } from '../growthRadarMirror';

afterEach(() => {
  __resetGrowthRadarMirrorForTests();
  vi.unstubAllGlobals();
});

describe('consent banner counts reach the cookieless Growth Radar tracker', () => {
  it.each(['consent_banner_shown', 'consent_accepted', 'consent_declined', 'consent_custom_saved'])(
    'mirrors %s',
    (event) => {
      const capture = vi.fn();
      vi.stubGlobal('window', { location: { hostname: 'www.lexiclash.live' }, gr: { capture } });
      mirrorGrowthEvent(event, { trigger: 'game_completed' });
      expect(capture).toHaveBeenCalledWith(`growth:${event}`, { trigger: 'game_completed' });
    },
  );
});
