'use client';

import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useMusic } from '@/contexts/MusicContext';
import { useSoundEffects } from '@/contexts/SoundEffectsContext';
import { useNativeAppStatePause } from '@/hooks/useNativeAppStatePause';
import type { TdEvent } from '@/shared/td/types';
import { CUES, cuesForEvent, resolveCue, type TdSoundName } from './tdSfxPlan';
import { createTdPlayer } from './tdSfxPlayer';

/** The tower defence's own sound set; follows the app's sound mute and volume. */
export function useTdSfx() {
  const { sfxMuted, sfxVolume, toggleSfxMute } = useSoundEffects();
  const { isMuted: musicMuted, isPlaying: siteMusic, stopMusic } = useMusic();
  const player = useRef<ReturnType<typeof createTdPlayer> | null>(null);
  const settings = useRef({ sfxMuted, sfxVolume, musicMuted });
  const battle = useRef({ running: false, paused: false });

  const syncBed = useCallback(() => {
    const { sfxMuted: muted, sfxVolume: volume, musicMuted: noMusic } = settings.current;
    player.current?.music(battle.current.running && !battle.current.paused && !muted && !noMusic, volume);
  }, []);

  useEffect(() => {
    player.current = createTdPlayer();
    syncBed();
    return () => {
      player.current?.dispose();
      player.current = null;
    };
  }, [syncBed]);

  // the game brings its own battle bed; the site's music would play over it
  useEffect(() => {
    if (siteMusic) stopMusic(300);
  }, [siteMusic, stopMusic]);

  useEffect(() => {
    settings.current = { sfxMuted, sfxVolume, musicMuted };
    syncBed();
  }, [sfxMuted, sfxVolume, musicMuted, syncBed]);

  // WKWebView doesn't reliably fire visibilitychange when the app is backgrounded
  useNativeAppStatePause({
    onBackground: useCallback(() => player.current?.music(false), []),
    onForeground: syncBed,
  });

  /** `gapMs` is an extra throttle on top of the cue's own. */
  const lastAt = useRef<Partial<Record<TdSoundName, number>>>({});
  const play = useCallback((name: TdSoundName, gapMs = 0, volume?: number) => {
    const { sfxMuted: muted, sfxVolume: master } = settings.current;
    if (muted) return;
    const now = performance.now();
    if (gapMs && now - (lastAt.current[name] ?? -Infinity) < gapMs) return;
    lastAt.current[name] = now;
    const cue = resolveCue(name);
    player.current?.play(cue, (volume ?? CUES[cue].volume) * master);
  }, []);

  const setPaused = useCallback(
    (paused: boolean) => {
      battle.current.paused = paused;
      syncBed();
    },
    [syncBed],
  );

  const reset = useCallback(() => {
    battle.current = { running: false, paused: false };
    syncBed();
  }, [syncBed]);

  const onEvents = useCallback(
    (events: TdEvent[]) => {
      for (const e of events) {
        if (e.type === 'waveStart' || e.type === 'won' || e.type === 'lost') {
          battle.current = { running: e.type === 'waveStart', paused: false };
          syncBed();
        }
        for (const cue of cuesForEvent(e)) play(cue);
      }
    },
    [play, syncBed],
  );

  return useMemo(
    () => ({ play, onEvents, setPaused, reset, muted: sfxMuted, toggleMute: toggleSfxMute }),
    [play, onEvents, setPaused, reset, sfxMuted, toggleSfxMute],
  );
}
