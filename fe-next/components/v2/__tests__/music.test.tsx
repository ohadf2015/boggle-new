import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { RoomView } from '@/shared/v2/types';

const view = (phase: string, game: string, more: object = {}) => ({ phase: { name: phase, startedAt: 0, endsAt: null }, game, ...more }) as unknown as RoomView;

class Param {
  value = 1;
  marks: [string, number, number][] = [];
  setValueAtTime(v: number, t: number) { this.marks.push(['set', v, t]); }
  linearRampToValueAtTime(v: number, t: number) { this.marks.push(['ramp', v, t]); }
  cancelScheduledValues(t: number) { this.marks = this.marks.filter((m) => m[2] < t); }
}
const sources: Source[] = [];
class Source {
  buffer: unknown = null; loop = false; loopStart = 0; loopEnd = 0; playbackRate = new Param(); stopped = false; started = false;
  constructor() { sources.push(this); }
  connect<T>(to: T) { return to; }
  start() { this.started = true; }
  stop() { this.stopped = true; }
}
class FakeContext {
  state = 'running'; currentTime = 10; sampleRate = 100; destination = {};
  createBufferSource() { return new Source(); }
  createGain() { return { gain: new Param(), connect: <T,>(to: T) => to, disconnect() {} }; }
  createDynamicsCompressor() { return { connect: <T,>(to: T) => to }; }
  createBuffer() { return { getChannelData: () => new Float32Array(1) }; }
  decodeAudioData = async (b: ArrayBuffer) => b;
  resume = vi.fn(async () => { this.state = 'running'; });
  suspend = vi.fn(async () => { this.state = 'suspended'; });
  close = async () => {};
}

const load = async () => {
  vi.resetModules();
  const sound = await import('../sound');
  const music = await import('../music');
  return { ...sound, ...music };
};
const settle = () => new Promise((r) => setTimeout(r, 0));
const playing = () => sources.filter((s) => s.started && !s.stopped);

beforeEach(() => {
  sources.length = 0;
  localStorage.clear();
  vi.stubGlobal('AudioContext', FakeContext);
  vi.stubGlobal('fetch', vi.fn(async (url: string) => ({ ok: true, arrayBuffer: async () => url })));
});
afterEach(() => vi.unstubAllGlobals());

describe('which music belongs where', () => {
  it('gives every game its own, bosses theirs, and the lobby and finale the party', async () => {
    const { trackFor } = await load();
    expect(trackFor(view('lobby', 'blast'))).toBe('lobby');
    expect(trackFor(view('finale', 'globe'))).toBe('lobby');
    expect(trackFor(view('countdown', 'globe'))).toBe('planet');
    expect(trackFor(view('answer', 'rarest'))).toBe('quiz');
    expect(trackFor(view('blast', 'blast', { blast: { run: null } }))).toBe('arcade');
    expect(trackFor(view('blast', 'run', { blast: { run: { kind: 'gems', state: 'on' } } }))).toBe('castle');
    expect(trackFor(view('blast', 'run', { blast: { run: { kind: 'boss', state: 'on' } } }))).toBe('boss');
    expect(trackFor(view('blast', 'run', { blast: { run: { kind: 'boss', state: 'lost' } } }))).toBe('castle');
  });
  it('has a file for each', async () => {
    const { TRACKS } = await load();
    for (const name of Object.keys(TRACKS)) expect(existsSync(join(process.cwd(), 'public/music/v2', `${name}.mp3`)), name).toBe(true);
  });
});

describe('playing it', () => {
  it('waits for the first touch, then loops without a gap', async () => {
    const m = await load();
    m.playMusic('lobby');
    await settle();
    expect(fetch).not.toHaveBeenCalled();
    m.wakeSound();
    await settle();
    const [s] = playing();
    expect(s.loop).toBe(true);
    expect(s.loopEnd - s.loopStart).toBeCloseTo(m.TRACKS.lobby, 5);
  });
  it('plays only the last one asked for, however slowly the files come', async () => {
    const m = await load();
    m.wakeSound();
    const slow: ((v: unknown) => void)[] = [];
    vi.mocked(fetch).mockImplementation((url) => new Promise((r) => slow.push(() => r({ ok: true, arrayBuffer: async () => url } as never))));
    m.playMusic('lobby');
    m.playMusic('arcade');
    slow[1](0);
    await settle();
    slow[0](0);
    await settle();
    expect(playing().map((s) => s.buffer)).toEqual(['/music/v2/arcade.mp3']);
  });
  it('downloads nothing while the sound is off, and starts when it comes on', async () => {
    const m = await load();
    m.setMuted(true);
    m.wakeSound();
    m.playMusic('lobby');
    await settle();
    expect(fetch).not.toHaveBeenCalled();
    m.setMuted(false);
    await settle();
    expect(playing()).toHaveLength(1);
  });
  it('hurries for the last seconds, and forgets that when the end moves', async () => {
    const m = await load();
    m.wakeSound();
    m.playMusic('arcade', 30_000);
    await settle();
    expect(playing()[0].playbackRate.marks).toContainEqual(['set', m.HURRY, 40]);
    m.playMusic('arcade');
    expect(playing()).toHaveLength(1);
    expect(playing()[0].playbackRate.marks.some((x) => x[1] === m.HURRY)).toBe(false);
  });
  it('tries again next time when a file did not come', async () => {
    const m = await load();
    m.wakeSound();
    vi.mocked(fetch).mockResolvedValueOnce({ ok: false } as never);
    m.playMusic('lobby');
    await settle();
    expect(playing()).toHaveLength(0);
    m.playMusic('arcade');
    m.playMusic('lobby');
    await settle();
    expect(playing().map((s) => s.buffer)).toEqual(['/music/v2/lobby.mp3']);
  });
  it('keeps only two in memory: a decoded minute is 20 MB on a phone', async () => {
    const m = await load();
    m.wakeSound();
    for (const t of ['castle', 'boss', 'castle', 'boss', 'lobby', 'castle'] as const) {
      m.playMusic(t);
      await settle();
    }
    // The boss comes and goes without a new download; after the lobby the castle has to come again.
    expect(vi.mocked(fetch).mock.calls.map(([u]) => String(u).match(/(\w+)\.mp3/)![1])).toEqual(['castle', 'boss', 'lobby', 'castle']);
  });
  it('is quiet while the page is hidden', async () => {
    const m = await load();
    m.wakeSound();
    m.playMusic('lobby');
    await settle();
    m.restSound(true);
    expect(m.soundOut()!.ac.suspend).toHaveBeenCalled();
    m.restSound(false);
    expect(m.soundOut()!.ac.resume).toHaveBeenCalled();
  });
});
