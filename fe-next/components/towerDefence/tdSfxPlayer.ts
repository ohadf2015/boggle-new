import type { Howl } from 'howler';
import { ensureHowl } from '@/lib/audio/audioLoader';
import logger from '@/utils/logger';
import { BED_SRC, CUES, createVoiceLimiter, jitterRate, pickVariant, type TdCue } from './tdSfxPlan';

const BED_VOLUME = 0.22;

/** Web Audio (not html5) so rate() really shifts pitch and dense waves don't exhaust the <audio> pool. */
export function createTdPlayer() {
  const howls = new Map<string, Howl>();
  const last: Partial<Record<TdCue, string>> = {};
  const limiter = createVoiceLimiter();
  let bed: Howl | null = null;
  let wantBed = false;
  let bedGain = 1;
  let disposed = false;

  const syncBed = () => {
    if (!bed) return;
    bed.volume(BED_VOLUME * bedGain);
    if (wantBed && !document.hidden) {
      if (!bed.playing()) bed.play();
    } else bed.pause();
  };
  document.addEventListener('visibilitychange', syncBed);

  ensureHowl()
    .then((Ctor) => {
      if (disposed) return;
      for (const src of Object.values(CUES).flatMap((c) => c.files)) {
        if (!howls.has(src)) howls.set(src, new Ctor({ src: [src] }));
      }
      bed = new Ctor({ src: BED_SRC, loop: true, preload: false });
      if (wantBed) bed.load();
      syncBed();
    })
    .catch((err) => logger.warn('[TD SFX] howler failed to load', err));

  return {
    play(name: TdCue, volume: number) {
      if (document.hidden || !limiter.admit(name, performance.now())) return;
      const src = pickVariant(CUES[name].files, last[name]);
      last[name] = src;
      const howl = howls.get(src);
      // a sound still decoding would play late, after the moment it belongs to
      if (!howl || howl.state() !== 'loaded') return;
      const id = howl.play();
      howl.volume(volume, id);
      howl.rate(jitterRate(CUES[name].jitter), id);
    },
    music(on: boolean, gain = 1) {
      wantBed = on;
      bedGain = gain;
      if (on && bed?.state() === 'unloaded') bed.load();
      syncBed();
    },
    dispose() {
      disposed = true;
      document.removeEventListener('visibilitychange', syncBed);
      howls.forEach((h) => h.unload());
      howls.clear();
      bed?.unload();
      bed = null;
    },
  };
}
