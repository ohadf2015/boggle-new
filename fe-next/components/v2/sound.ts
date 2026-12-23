/** Every effect is made here in code: no files to download, nothing to license. The music is in music.ts. */
let ac: AudioContext | null = null;
let out: GainNode | null = null;
let hiss: AudioBuffer | null = null;

const KEY = 'lexiclash-v2-muted';
let muted = false;
try {
  muted = localStorage.getItem(KEY) === '1';
} catch {
  /* storage is off: start with sound */
}

/** Music plays through the same way out, so one button silences everything. */
let tell: (state: 'on' | 'closed') => void = () => {};
export const onSound = (f: typeof tell): void => { tell = f; };
export const soundOut = () => (ac && out ? { ac, out } : null);

export const isMuted = () => muted;
export function setMuted(on: boolean): void {
  muted = on;
  if (out) out.gain.value = on ? 0 : 0.5;
  try {
    localStorage.setItem(KEY, on ? '1' : '0');
  } catch {
    /* the choice lasts until the page closes */
  }
  if (!on) tell('on');
}

/** Phones allow sound only after a touch, so call this from one. */
export function wakeSound(): void {
  if (!ac) {
    const Ctx = window.AudioContext ?? (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    ac = new Ctx();
    const squash = ac.createDynamicsCompressor();
    out = ac.createGain();
    out.gain.value = muted ? 0 : 0.5;
    out.connect(squash).connect(ac.destination);
    hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state === 'suspended') void ac.resume().catch(() => {});
  tell('on');
}
/** Nobody wants music from a page they are not looking at. */
export function restSound(hidden: boolean): void {
  void (hidden ? ac?.suspend() : ac?.resume())?.catch(() => {});
}
export function closeSound(): void {
  void ac?.close().catch(() => {});
  ac = out = hiss = null;
  tell('closed');
}

interface ToneOptions { at?: number; type?: OscillatorType; to?: number; vol?: number }
export function tone(freq: number, dur = 0.15, o: ToneOptions = {}): void {
  if (!ac || !out || muted) return;
  const t = ac.currentTime + (o.at ?? 0);
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = o.type ?? 'triangle';
  osc.frequency.setValueAtTime(freq, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(o.vol ?? 0.3, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}
interface NoiseOptions { at?: number; type?: BiquadFilterType; to?: number; vol?: number }
export function noise(dur = 0.2, freq = 900, o: NoiseOptions = {}): void {
  if (!ac || !out || !hiss || muted) return;
  const t = ac.currentTime + (o.at ?? 0);
  const src = ac.createBufferSource();
  const f = ac.createBiquadFilter();
  const g = ac.createGain();
  src.buffer = hiss;
  f.type = o.type ?? 'bandpass';
  f.frequency.setValueAtTime(freq, t);
  if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  g.gain.setValueAtTime(o.vol ?? 0.3, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t, Math.random() * 0.5, dur + 0.02);
}

const STEPS = [0, 2, 4, 7, 9];
/** A cheerful five-note scale: any run of these sounds fine together. */
export const note = (i: number) => 392 * 2 ** ((STEPS[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12);

export const sfx = {
  step: (i: number) => { tone(note(i), 0.13, { vol: 0.26 }); tone(note(i) * 2, 0.06, { vol: 0.08, type: 'sine' }); },
  claim: (i: number) => { tone(note(i + 3), 0.16, { vol: 0.22, type: 'square' }); noise(0.05, 1800, { vol: 0.12 }); },
  key: () => { tone(620, 0.04, { vol: 0.1, type: 'sine' }); noise(0.03, 3200, { vol: 0.1 }); },
  del: () => tone(380, 0.05, { vol: 0.1, type: 'sine', to: 300 }),
  no: () => { tone(170, 0.13, { type: 'sawtooth', vol: 0.14, to: 120 }); tone(130, 0.18, { type: 'sawtooth', vol: 0.14, to: 90, at: 0.09 }); },
  lock: () => { tone(note(3), 0.2, { type: 'square', vol: 0.2 }); tone(note(5), 0.26, { type: 'square', vol: 0.2, at: 0.07 }); noise(0.05, 2600, { vol: 0.16 }); },
  otherLock: () => tone(note(7), 0.12, { vol: 0.12, type: 'sine' }),
  drop: () => { tone(260, 0.18, { to: 90, vol: 0.28, type: 'sine' }); noise(0.1, 500, { vol: 0.2, type: 'lowpass' }); },
  boop: () => tone(520 + Math.random() * 120, 0.09, { to: 780, vol: 0.14, type: 'sine' }),
  letter: (i: number) => { tone(note(i), 0.2, { vol: 0.24, type: 'square' }); tone(note(i) * 1.5, 0.16, { vol: 0.1 }); },
  cheer: () => { [0, 2, 4, 5, 7].forEach((n, i) => tone(note(n), 0.3, { at: i * 0.07, vol: 0.24, type: 'square' })); noise(0.9, 1300, { vol: 0.12, at: 0.1 }); },
  tick: (high = false) => tone(high ? 1200 : 900, 0.035, { vol: 0.13, type: 'square' }),
  count: (n: number) => { tone(n > 0 ? 392 : 784, n > 0 ? 0.16 : 0.5, { vol: 0.3, type: 'square' }); },
  whoosh: () => noise(0.4, 500, { to: 2600, vol: 0.32 }),
  call: (i: number) => { noise(0.3, 900 - i * 90, { to: 240, vol: 0.26 }); tone(note(6 - i), 0.16, { vol: 0.2, type: 'square' }); },
  out: () => { tone(110, 0.4, { to: 40, vol: 0.5, type: 'sine' }); noise(0.3, 1200, { to: 200, vol: 0.4, type: 'lowpass' }); tone(900, 0.7, { to: 150, vol: 0.16, type: 'sine', at: 0.12 }); },
  roll: (sec: number) => { for (let t = 0; t < sec; t += 0.055) noise(0.05, 260 + t * 260, { at: t, vol: 0.1 + t * 0.09, type: 'lowpass' }); },
  splat: () => { noise(0.28, 1500, { to: 160, vol: 0.5, type: 'lowpass' }); tone(260, 0.2, { to: 70, vol: 0.3, type: 'sine' }); },
  shutter: () => { noise(0.04, 4200, { vol: 0.3 }); noise(0.05, 2600, { vol: 0.26, at: 0.09 }); },
  boom: () => { tone(110, 0.6, { to: 30, vol: 0.6, type: 'sine' }); noise(0.5, 1400, { to: 200, vol: 0.5, type: 'lowpass' }); },
  win: () => [0, 2, 4, 5, 7, 9].forEach((n, i) => tone(note(n), 0.36, { at: i * 0.085, vol: 0.28, type: 'square' })),
  points: (i: number) => tone(note(i) * 1.5, 0.08, { vol: 0.12, type: 'sine' }),
};

export function buzz(pattern: number | number[]): void {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* not allowed here */
  }
}
