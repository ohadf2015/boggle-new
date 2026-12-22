/**
 * Lazy Audio Loading Utilities for CrazyGames Portal Integration
 *
 * Purpose: Defer all audio loading until user interaction or explicit preload call.
 * Reduces initial download from 57MB (music) to near-zero bytes on initial page load.
 *
 * CrazyGames requirement: Initial download <50MB (ideally <20MB for mobile homepage)
 */

import type { Howl as HowlType, HowlOptions } from 'howler';
import logger from '@/utils/logger';
import { getAssetUrl } from '@/lib/assets/cdn';
import { mediaVolumeIsReadOnly, routeHtml5VolumeThroughGain } from './html5VolumeBridge';

// Re-export the Howl type so consumers can reference it without importing howler directly.
export type { HowlType };

/**
 * Cached Howl constructor — populated on first call to ensureHowl().
 * Keeps the ~50 KB howler runtime out of the initial JS bundle.
 */
let _HowlCtor: (typeof import('howler'))['Howl'] | null = null;
let _howlPromise: Promise<(typeof import('howler'))['Howl']> | null = null;

/**
 * Ensure the howler module is loaded and return the Howl constructor.
 * Multiple concurrent calls share a single import() promise.
 */
export async function ensureHowl(): Promise<(typeof import('howler'))['Howl']> {
  if (_HowlCtor) return _HowlCtor;
  if (!_howlPromise) {
    _howlPromise = import('howler').then((mod) => {
      _HowlCtor = mod.Howl;
      patchHowlerUnloadWithoutClock(mod.Howler as unknown as HowlerRebuild);
      patchHowlerRemoveEventListenerRace();
      patchHowlerStaleSoundListeners(mod);
      patchHowlerLoadQueueRecursion(_HowlCtor);
      patchHowlerPlayReentry(_HowlCtor);
      if (mediaVolumeIsReadOnly()) routeHtml5VolumeThroughGain(mod.Howler as unknown as Parameters<typeof routeHtml5VolumeThroughGain>[0]);
      return _HowlCtor;
    });
  }
  return _howlPromise;
}

interface HowlerRebuild {
  unload: () => unknown;
  _setup: () => unknown;
  _muted: boolean;
  _volume: number;
  ctx?: { destination: unknown } | null;
  masterGain?: { gain: { value: number }; connect: (to: unknown) => unknown } | null;
}

/**
 * On iPhone the first Howl rebuilds Howler's AudioContext. While iOS has no audio
 * device to give (a call, another app holding it) the new context's currentTime is
 * NaN, so Howler's setValueAtTime throws "The provided value is non-finite" and the
 * Howl is never built. Finish the rebuild without the clock: same gain, connected.
 * Exported for unit testing.
 */
export function patchHowlerUnloadWithoutClock(howler: HowlerRebuild): void {
  const original = howler.unload;
  howler.unload = function (this: HowlerRebuild) {
    try {
      return original.call(this);
    } catch (err) {
      if (!(err instanceof TypeError) || !this.ctx || !this.masterGain) throw err;
      this.masterGain.gain.value = this._muted ? 0 : this._volume;
      this.masterGain.connect(this.ctx.destination);
      this._setup();
      return this;
    }
  };
}

/**
 * Patch Howler.js HTML5 audio race condition where _endTimers[id] is cleared
 * before the 'ended' event fires, causing removeEventListener to receive
 * undefined instead of a function. We wrap Audio.prototype.removeEventListener
 * to silently ignore non-function listeners (matches browser spec behavior
 * for null listeners but not undefined).
 */
function patchHowlerRemoveEventListenerRace(): void {
  if (typeof window === 'undefined') return;
  const proto = HTMLAudioElement.prototype;
  const parent = Object.getPrototypeOf(proto) as HTMLMediaElement;
  // Resolve the inherited method per call: Sentry loads after howler and wraps add/remove on EventTarget; a captured native remove never matches its wrapped listeners, so Howler's self-removing canplaythrough/ended handlers fire forever.
  proto.removeEventListener = function (
    this: HTMLAudioElement,
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | EventListenerOptions
  ) {
    if (listener == null || typeof listener === 'number') return;
    return parent.removeEventListener.call(this, type, listener, options);
  } as typeof proto.removeEventListener;
}

/**
 * Howler's HTML5 Sound listeners (canplaythrough / ended / error) read
 * `this._node`, which `Howl.unload()` deletes. When one of those events still
 * reaches an unloaded Sound, the listener throws on every event of the pooled
 * <audio> element (Sentry JAVASCRIPT-NEXTJS-25R: "reading 'duration'", 1.8k
 * events from one tab). A Sound with no node has nothing left to update, so
 * the listener becomes a no-op.
 *
 * Sound is not exported; howler publishes it on the global object. Sounds bind
 * these listeners at construction, so this must run before the first Howl —
 * createLazyHowl guarantees that via ensureHowl().
 */
/**
 * Resolve Howler's internal Sound prototype. UMD sets globalThis.Sound when
 * `global`/`window` is available, but some bundlers evaluate the CJS branch
 * without assigning to globalThis — then the stale-listener patch is a no-op
 * and production keeps throwing on `duration` / `removeEventListener`.
 * Fall back to probing a disposable Howl's `_sounds[0]`.
 * Exported for unit testing.
 */
type SoundProto = Record<string, (this: { _node?: unknown }, ...args: unknown[]) => unknown>;

/** Minimal structural shape of the howler module the probe relies on. */
interface HowlerModuleLike {
  Howl: new (options: any) => { load: () => unknown; unload: () => unknown };
  Howler: { codecs: (ext: string) => boolean };
}

export function resolveHowlerSoundPrototype(mod: HowlerModuleLike): SoundProto | null {
  const fromGlobal = (globalThis as { Sound?: { prototype: SoundProto } }).Sound?.prototype;
  if (fromGlobal) return fromGlobal;
  const { Howl, Howler } = mod;
  try {
    // Tiny silent wav — never plays; html5 so a Sound gets a real _node pool slot.
    const probe = new Howl({
      src: [
        'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=',
      ],
      html5: true,
      preload: false,
      volume: 0,
    });
    // Howler constructs Sound objects lazily inside load(), and only when a
    // codec check passes — a preload:false (or codec-less jsdom) probe has an
    // empty _sounds array and the stale-listener patch silently never applies.
    // Force the codec gate so the Sound is built synchronously.
    const originalCodecs = Howler.codecs;
    Howler.codecs = () => true;
    try {
      probe.load();
    } finally {
      Howler.codecs = originalCodecs;
    }
    const sound = (probe as unknown as { _sounds?: { constructor?: { prototype: SoundProto } }[] })
      ._sounds?.[0];
    const proto = sound?.constructor?.prototype ?? null;
    probe.unload();
    return proto;
  } catch {
    return null;
  }
}

function patchHowlerStaleSoundListeners(mod: typeof import('howler')): void {
  type Listener = (this: { _node?: unknown }, ...args: unknown[]) => unknown;
  const proto = resolveHowlerSoundPrototype(mod);
  if (!proto) return;
  for (const name of ['_loadListener', '_endListener', '_errorListener']) {
    const original = proto[name];
    if (typeof original !== 'function') continue;
    proto[name] = function (this: { _node?: unknown }, ...args: unknown[]) {
      if (!this._node) return;
      return original.apply(this, args);
    };
  }

  // Howl.unload() calls sound._node.removeEventListener without a null check.
  // After a prior unload/`_node` wipe this becomes
  // "Cannot read properties of undefined (reading 'removeEventListener')".
  type HowlProto = {
    unload?: (this: { _sounds?: { _node?: { removeEventListener?: unknown } | null }[] }) => unknown;
  };
  const howlProto = mod.Howl.prototype as HowlProto;
  const origUnload = howlProto.unload;
  if (typeof origUnload !== 'function' || (origUnload as { __urPatched?: boolean }).__urPatched) {
    return;
  }
  const guarded = function (
    this: { _sounds?: { _node?: { removeEventListener?: unknown } | null }[] }
  ) {
    const sounds = this._sounds;
    if (Array.isArray(sounds)) {
      for (const s of sounds) {
        if (s && !s._node) {
          // Leave a inert stub so howler's removeEventListener calls no-op.
          s._node = {
            removeEventListener() {},
            // howler also touches pause/load/currentTime during teardown in html5 mode
            pause() {},
            load() {},
            currentTime: 0,
          } as unknown as { removeEventListener?: unknown };
        }
      }
    }
    return origUnload.call(this);
  };
  (guarded as { __urPatched?: boolean }).__urPatched = true;
  howlProto.unload = guarded;
}

/**
 * Howler's Howl._loadQueue drains its action queue by recursion:
 * volume() succeeds → _emit('volume') → _loadQueue('volume') → shift →
 * _loadQueue() → task.action() → volume() → _emit('volume') → …
 * Every volume()/fade() call made while the Howl is play-locked or still
 * loading queues one task; a long lock (slow play() promise, suspended
 * AudioContext) plus slider drags builds a queue of hundreds, and the first
 * successful volume() cascades through all of them in one synchronous
 * recursion — RangeError: Maximum call stack size exceeded (Sentry issue
 * 149131810). Same drain semantics, but iterative: a re-entrancy flag turns
 * the emit-driven nested calls into simple shifts and lets one flat loop
 * drive the queue.
 */
function patchHowlerLoadQueueRecursion(Howl: (typeof import('howler'))['Howl']): void {
  type QueueTask = { event: string; action: () => void };
  type QueueHowl = { _queue: QueueTask[]; _playLock?: boolean; __lexiDrainingQueue?: boolean };
  type HowlProto = { _loadQueue?: (this: QueueHowl, event?: string) => unknown };
  const proto = Howl.prototype as HowlProto;
  const original = proto._loadQueue;
  if (typeof original !== 'function' || (original as { __lqPatched?: boolean }).__lqPatched) {
    return;
  }

  const iterative = function (this: QueueHowl, event?: string) {
    const self = this;
    if (!Array.isArray(self._queue) || self._queue.length === 0) return self;

    // html5 play().then() only emits 'play', so a volume/fade queued behind the lock never matches and the track stays at volume 0.
    if (event === 'play' && self._queue[0].event !== 'play' && !self._playLock) event = undefined;

    if (self.__lexiDrainingQueue) {
      // Re-entrant call from an action's _emit: keep howler's shift semantics
      // (a matching event consumes the head task) and let the outer loop run
      // the next action once the current one returns.
      if (event && self._queue[0] && self._queue[0].event === event) {
        self._queue.shift();
      }
      return self;
    }

    self.__lexiDrainingQueue = true;
    try {
      let pendingEvent = event;
      while (self._queue.length > 0) {
        const task = self._queue[0];
        if (pendingEvent) {
          if (task.event !== pendingEvent) break;
          self._queue.shift();
          pendingEvent = undefined;
          continue;
        }
        task.action();
        // The action didn't consume itself (no matching emit — e.g. still
        // play-locked so it re-queued): leave it queued for the next event,
        // exactly as howler's single-step recursion would.
        if (self._queue[0] === task) break;
      }
    } finally {
      self.__lexiDrainingQueue = false;
    }
    return self;
  };
  (iterative as { __lqPatched?: boolean }).__lqPatched = true;
  proto._loadQueue = iterative;
}

/**
 * Howler html5 looping is `_ended` → `play(id)`. For a Howl whose decoded
 * duration is 0 / NaN (truncated file, empty CDN 200, html5 metadata not
 * ready) that restart is SYNCHRONOUS, so `_ended → play → _ended` recurses
 * without bound (Sentry 1PP/1RZ). MusicContext's onload duration guard never
 * runs for SFX (fire-crackle) or for a Howl that plays before onload.
 *
 * A second html5 play() on an already-playing looping Howl also spawns a NEW
 * Audio element — stacked "infinite" beds. Refuse that; return the live id.
 */
function patchHowlerPlayReentry(Howl: (typeof import('howler'))['Howl']): void {
  type PlayHowl = {
    _loop?: boolean;
    _state?: string;
    _sounds?: { _id: number }[];
    __lexiPlayReentering?: boolean;
    duration: () => number;
    loop: (v?: boolean) => boolean | unknown;
    playing: () => boolean;
    state?: () => string;
  };
  type HowlProto = {
    play?: (this: PlayHowl, sprite?: unknown) => unknown;
  };
  const proto = Howl.prototype as HowlProto;
  const original = proto.play;
  if (typeof original !== 'function' || (original as { __lexiPlayPatched?: boolean }).__lexiPlayPatched) {
    return;
  }

  const guarded = function (this: PlayHowl, sprite?: unknown) {
    if (this.__lexiPlayReentering) {
      return this._sounds?.[0]?._id;
    }

    const duration = typeof this.duration === 'function' ? this.duration() : 0;
    const loaded = this._state === 'loaded' || (typeof this.state === 'function' && this.state() === 'loaded');
    // Only kill looping after we KNOW the file decoded to nothing. An unloaded
    // Howl reports duration 0 — that's every music bed on first play().
    if (this._loop && loaded && !(duration > 0)) {
      this.loop(false);
      return this._sounds?.[0]?._id;
    }

    if (this._loop && sprite == null && typeof this.playing === 'function' && this.playing()) {
      return this._sounds?.[0]?._id;
    }

    this.__lexiPlayReentering = true;
    try {
      return original.call(this, sprite);
    } finally {
      this.__lexiPlayReentering = false;
    }
  };
  (guarded as { __lexiPlayPatched?: boolean }).__lexiPlayPatched = true;
  proto.play = guarded;
}

/**
 * Return the cached Howl constructor **synchronously**.
 * Throws if howler has not been loaded yet (call ensureHowl() first in an
 * effect or event handler).
 */
function getHowlSync(): (typeof import('howler'))['Howl'] {
  if (!_HowlCtor) {
    throw new Error('[AudioLoader] Howl not loaded yet — call ensureHowl() first');
  }
  return _HowlCtor;
}

/**
 * Priority levels for progressive audio loading
 */
export enum AUDIO_LOAD_PRIORITY {
  /** Core game sounds (word accepted, invalid) - load first on user interaction */
  CRITICAL = 0,
  /** Common gameplay sounds (combo, timer warning) - load during idle time */
  HIGH = 1,
  /** Background music - load on-demand when needed */
  NORMAL = 2,
  /** Rare sounds (achievements, earthquake) - load only when triggered */
  LOW = 3,
}

/**
 * Create a lazy-loading Howl instance
 *
 * Always sets preload: false and html5: true to prevent automatic loading
 * and enable streaming (reduces memory footprint).
 *
 * IMPORTANT: ensureHowl() must have been awaited before calling this function.
 *
 * @param src - Audio file path(s)
 * @param options - Optional Howl configuration (volume, loop, etc.)
 * @returns Configured Howl instance (not yet loaded)
 *
 * @example
 * await ensureHowl();
 * const bgMusic = createLazyHowl('/music/background.mp3', { loop: true, volume: 0.5 });
 */
export function createLazyHowl(
  src: string | string[],
  options?: Partial<HowlOptions>
): HowlType {
  const Howl = getHowlSync();
  // Route every audio src through the CDN resolver. This is the single choke
  // point for all music + sound-effect loading, so the only edit needed to
  // offload audio to Supabase Storage lives here.
  const srcs = (Array.isArray(src) ? src : [src]).map(getAssetUrl);
  return new Howl({
    src: srcs,
    preload: false, // CRITICAL: Prevent automatic loading
    html5: true, // Enable streaming, reduces memory footprint
    ...options, // Allow volume, loop, etc. overrides
  });
}

/**
 * Preload audio on-demand
 *
 * Safe to call multiple times (no-op if already loaded).
 * Returns promise that resolves when audio is ready to play.
 *
 * @param howl - Howl instance to preload
 * @returns Promise that resolves when loaded or rejects on error
 */
export function preloadAudioOnDemand(howl: HowlType): Promise<void> {
  return new Promise((resolve) => {
    // Already loaded - no-op
    if (howl.state() === 'loaded') {
      resolve();
      return;
    }

    // Currently loading - wait for it
    if (howl.state() === 'loading') {
      howl.once('load', () => resolve());
      howl.once('loaderror', () => resolve()); // Gracefully degrade
      return;
    }

    // Not loaded yet - start loading
    howl.once('load', () => {
      logger.log('[AudioLoader] Preloaded audio successfully');
      resolve();
    });

    howl.once('loaderror', (_id, err) => {
      // err is typically a numeric Howler error code (e.g., 4 = MEDIA_ERR_SRC_NOT_SUPPORTED)
      logger.debug('[AudioLoader] Failed to preload audio, error code:', err);
      resolve(); // Gracefully degrade — audio is non-critical
    });

    howl.load();
  });
}

/**
 * Preload multiple sounds by priority level
 *
 * @param sounds - Map of sound key to Howl instance
 * @param priorities - Map of sound key to priority level
 * @param priority - Priority level to load
 */
export async function preloadByPriority(
  sounds: Map<string, HowlType>,
  priorities: Map<string, AUDIO_LOAD_PRIORITY>,
  priority: AUDIO_LOAD_PRIORITY
): Promise<void> {
  const soundsToLoad: Array<{ key: string; howl: HowlType }> = [];

  // Find all sounds matching the priority
  sounds.forEach((howl, key) => {
    if (priorities.get(key) === priority) {
      soundsToLoad.push({ key, howl });
    }
  });

  if (soundsToLoad.length === 0) {
    logger.log(`[AudioLoader] No sounds to load for priority ${priority}`);
    return;
  }

  logger.log(`[AudioLoader] Loading ${soundsToLoad.length} sounds at priority ${priority}`);

  // Load all sounds in parallel
  const loadPromises = soundsToLoad.map(({ key, howl }) =>
    preloadAudioOnDemand(howl).catch(err => {
      logger.warn(`[AudioLoader] Failed to load ${key}:`, err);
      // Don't fail the entire batch if one sound fails
      return Promise.resolve();
    })
  );

  await Promise.all(loadPromises);
  logger.log(`[AudioLoader] Finished loading priority ${priority} sounds`);
}
