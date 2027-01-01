import type { RoomView } from '@/shared/v2/types';
import { isMuted, onSound, soundOut } from './sound';

/**
 * One loop per world, all made with Suno. The number is the loop's length in seconds:
 * the file goes on for a moment after it, so the seam never lands on the mp3's own padding.
 */
export const TRACKS = {
  lobby: 34.0431,
  arcade: 42.6644,
  castle: 45.749,
  boss: 29.835,
  planet: 69.3757,
  quiz: 37.1121,
} as const;
export type Track = keyof typeof TRACKS;

/** How much faster it goes when time runs out. */
export const HURRY = 1.09;
const LEVEL = 0.34;
const FADE = 0.7;
const SEAM = 0.3;

export function trackFor(view: RoomView): Track {
  if (view.phase.name === 'lobby' || view.phase.name === 'finale') return 'lobby';
  if (view.game === 'rarest' || view.game === 'classic') return 'quiz';
  if (view.game === 'hunt') return 'castle';
  if (view.game === 'globe') return 'planet';
  if (view.game === 'blast') return 'arcade';
  const run = view.blast?.run;
  return run?.kind === 'boss' && run.state === 'on' ? 'boss' : 'castle';
}

let want: Track | null = null;
/** The moment to hurry, on this page's own clock. */
let hurryAt = Infinity;
let now: { track: Track; src: AudioBufferSourceNode; gain: GainNode } | null = null;
const files = new Map<Track, Promise<AudioBuffer>>();

function file(ac: AudioContext, track: Track): Promise<AudioBuffer> {
  let f = files.get(track);
  if (!f) {
    f = fetch(`/music/v2/${track}.mp3`).then(async (r) => {
      if (!r.ok) throw new Error(`music ${track}: ${r.status}`);
      return ac.decodeAudioData(await r.arrayBuffer());
    });
    // Asked for again next time.
    f.catch(() => files.delete(track));
  }
  // The last two used stay decoded; more would be a lot of memory on a phone.
  files.delete(track);
  files.set(track, f);
  if (files.size > 2) files.delete(files.keys().next().value!);
  return f;
}

function pace(): void {
  const ac = soundOut()?.ac;
  if (!ac || !now) return;
  const rate = now.src.playbackRate;
  const at = ac.currentTime + Math.max(0, hurryAt - performance.now()) / 1000;
  rate.cancelScheduledValues(0);
  rate.setValueAtTime(1, ac.currentTime);
  if (Number.isFinite(at)) rate.setValueAtTime(HURRY, at);
}

function hush(): void {
  const ac = soundOut()?.ac;
  if (!now) return;
  if (ac) {
    now.gain.gain.cancelScheduledValues(0);
    now.gain.gain.setValueAtTime(LEVEL, ac.currentTime);
    now.gain.gain.linearRampToValueAtTime(0, ac.currentTime + FADE);
    now.src.stop(ac.currentTime + FADE);
  }
  now = null;
}

async function start(): Promise<void> {
  const sound = soundOut();
  const track = want;
  if (!sound || !track || isMuted() || now?.track === track) return;
  const { ac, out } = sound;
  const buffer = await file(ac, track).catch(() => null);
  // Something else may have been asked for while the file came.
  if (!buffer || want !== track || now?.track === track || soundOut()?.ac !== ac || isMuted()) return;
  hush();
  const src = ac.createBufferSource();
  const gain = ac.createGain();
  src.buffer = buffer;
  src.loop = true;
  src.loopStart = SEAM;
  src.loopEnd = SEAM + TRACKS[track];
  gain.gain.setValueAtTime(0, ac.currentTime);
  gain.gain.linearRampToValueAtTime(LEVEL, ac.currentTime + FADE);
  src.connect(gain).connect(out);
  src.start();
  now = { track, src, gain };
  pace();
}

/** Play this from now on, and hurry `hurryIn` ms from now. */
export function playMusic(track: Track, hurryIn = Infinity): void {
  want = track;
  hurryAt = performance.now() + hurryIn;
  if (now?.track === track) pace();
  else void start();
}

onSound((state) => {
  if (state === 'on') void start();
  else {
    // The page let go of its sound: what was decoded for it goes too.
    now = null;
    want = null;
    files.clear();
  }
});
