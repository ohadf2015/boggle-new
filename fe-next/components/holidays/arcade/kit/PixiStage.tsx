'use client';

import { useEffect, useRef, type KeyboardEvent } from 'react';
import type { Application } from 'pixi.js';
import { keepRafLoopAlive, restartPixiTicker } from '@/lib/native/foregroundResume';
import { ScreenShake } from '@/lib/gameEngine/ScreenShake';
import { TweenManager } from '@/lib/gameEngine/Tween';
import { createFixedStep, STEP_MS } from '@/lib/holidays/arcade/kit/fixedStep';
import type { PointerSample } from '@/lib/holidays/arcade/kit/gesture';
import { cn } from '@/lib/utils';
import { ART_H, ART_W, artUrl, type FloatTone, type KitCtx, type Scene } from './types';
import type { KitSfx } from './useKitSfx';
import styles from './kit.module.css';

interface Props {
  art: string[];
  create: (ctx: KitCtx) => Scene;
  paused: boolean;
  reduced: boolean;
  sfx: KitSfx;
  label: string;
  focus?: { x: number; y: number };
  className?: string;
  onInput?: () => void;
  /** Fires once, on the first tap, press or key (a hover does not count), held or not. */
  onStart?: () => void;
  /** exp-arcade-first-move-v1: the game clock stays still until that first move. */
  holdUntilInput?: boolean;
  world?: { w: number; h: number };
}

const TONE: Record<FloatTone, string> = {
  gold: 'text-neo-cream',
  good: 'text-neo-lime',
  bad: 'text-neo-pink',
};

const HIT_STOP_RATE = 0.12;

// A tween whose sprite was destroyed (a round rebuild) throws on every frame and freezes the game loop; drop it quietly.
function guardTweens(tweens: TweenManager): TweenManager {
  const add = tweens.add.bind(tweens);
  tweens.add = (opts) => {
    let dead = false;
    const safe = (fn: () => void) => {
      if (dead) return;
      try {
        fn();
      } catch (err) {
        dead = true;
        console.info('[arcade] tween dropped', err);
      }
    };
    return add({ ...opts, onUpdate: (v) => safe(() => opts.onUpdate(v)), onComplete: opts.onComplete && (() => safe(() => opts.onComplete!())) });
  };
  return tweens;
}
const SLOW_MO_RATE = 0.3;

export default function PixiStage({ className, label, ...props }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const floatsRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const beginRef = useRef<() => void>(() => undefined);
  const propsRef = useRef(props);
  propsRef.current = props;

  useEffect(() => {
    const host = hostRef.current;
    const floats = floatsRef.current;
    if (!host || !floats) return;
    let disposed = false;
    let started = false;
    let begin: () => void = () => undefined;
    beginRef.current = () => begin();
    let app: Application | null = null;
    const offs: (() => void)[] = [];
    const keepAlive = keepRafLoopAlive(() => restartPixiTicker(app));

    void (async () => {
      const pixi = await import('pixi.js');
      const created = new pixi.Application();
      await created.init({
        backgroundAlpha: 0,
        antialias: true,
        resizeTo: host,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
      });
      if (disposed) {
        created.destroy({ removeView: true });
        return;
      }
      app = created;
      host.prepend(created.canvas);
      await pixi.Assets.load(propsRef.current.art.map(artUrl)).catch(() => undefined);
      const { ParticlePool } = await import('@/lib/gameEngine/ParticleSystem');
      if (disposed) return;

      const { reduced, focus = { x: 0.5, y: 0.5 } } = propsRef.current;
      const world = new pixi.Container();
      world.sortableChildren = true;
      const fx = new pixi.Container();
      fx.zIndex = 1000;
      world.addChild(fx);
      created.stage.addChild(world);
      const particles = new ParticlePool(fx);
      const shaker = new ScreenShake();
      const tweens = new TweenManager();
      const view = { scale: 1, x: 0, y: 0 };
      let stopMs = 0;
      let slowMs = 0;

      const layout = () => {
        const { width: w, height: h } = created.screen;
        const { w: ww, h: wh } = propsRef.current.world ?? { w: ART_W, h: ART_H };
        view.scale = Math.max(w / ww, h / wh);
        view.x = (w - ww * view.scale) * focus.x;
        view.y = (h - wh * view.scale) * focus.y;
        world.scale.set(view.scale);
        world.position.set(view.x, view.y);
      };
      layout();
      created.renderer.on('resize', layout);
      offs.push(() => created.renderer.off('resize', layout));

      const float = (x: number, y: number, text: string, tone: FloatTone = 'gold') => {
        const span = document.createElement('span');
        span.className = cn(styles.float, TONE[tone], 'font-neo-display text-2xl font-black [text-shadow:2px_2px_0_rgb(var(--neo-black)),-1px_-1px_0_rgb(var(--neo-black))]');
        span.dir = 'auto';
        span.textContent = text;
        span.style.left = `${view.x + x * view.scale}px`;
        span.style.top = `${view.y + y * view.scale}px`;
        span.addEventListener('animationend', () => span.remove(), { once: true });
        floats.appendChild(span);
        window.setTimeout(() => span.remove(), 1400);
      };

      const banner = (text: string) => {
        floats.querySelector(`.${styles.banner}`)?.remove();
        const span = document.createElement('span');
        span.className = cn(styles.banner, 'rounded-2xl border-[3px] border-black bg-[var(--arcade-accent)] text-neo-white px-4 py-1.5 font-neo-display text-2xl font-black shadow-hard-lg sm:text-3xl');
        span.textContent = text;
        span.addEventListener('animationend', () => span.remove(), { once: true });
        floats.appendChild(span);
        window.setTimeout(() => span.remove(), 2200);
      };

      const ctx: KitCtx = {
        pixi,
        app: created,
        world,
        fx,
        reduced,
        tex: (name) => pixi.Assets.get(artUrl(name)) ?? pixi.Texture.WHITE,
        tweens: guardTweens(tweens),
        shake: (intensity, seconds = 0.3) => {
          if (!reduced) shaker.shake({ intensity, duration: seconds, decay: 'exponential' });
        },
        hitStop: (ms) => {
          if (!reduced) stopMs = Math.max(stopMs, ms);
        },
        slowMo: (ms) => {
          if (!reduced) slowMs = Math.max(slowMs, ms);
        },
        burst: (preset, x, y, count) => {
          if (!reduced) particles.burst(preset, x, y, count);
        },
        float,
        banner,
        sfx: propsRef.current.sfx,
      };
      const scene = propsRef.current.create(ctx);
      sceneRef.current = scene;
      const holding = !!propsRef.current.holdUntilInput;
      // One step lays the opening board out; after that a held game waits for the first move.
      if (holding) scene.update(STEP_MS / 1000);
      let moved = false;
      begin = () => {
        if (moved) return;
        moved = true;
        started = true;
        propsRef.current.onStart?.();
      };
      if (!holding) started = true;

      const loop = createFixedStep((dt) => {
        scene.update(dt);
        tweens.update(dt);
        particles.update(dt);
      });
      created.ticker.add((ticker) => {
        keepAlive.beat();
        const frame = Math.min(ticker.deltaMS, 100);
        shaker.update(frame / 1000);
        world.position.set(view.x + shaker.offset.x, view.y + shaker.offset.y);
        if (propsRef.current.paused || document.hidden) return;
        if (!started) {
          tweens.update(frame / 1000);
          particles.update(frame / 1000);
          return;
        }
        const scale = stopMs > 0 ? HIT_STOP_RATE : slowMs > 0 ? SLOW_MO_RATE : 1;
        stopMs = Math.max(0, stopMs - frame);
        slowMs = Math.max(0, slowMs - frame);
        loop.advance(frame, scale);
      });

      const toWorld = (e: PointerEvent): PointerSample => {
        const r = host.getBoundingClientRect();
        return { x: (e.clientX - r.left - view.x) / view.scale, y: (e.clientY - r.top - view.y) / view.scale, t: performance.now() };
      };
      const on = (type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel', fn: (p: PointerSample) => void) => {
        const h = (e: PointerEvent) => {
          if (propsRef.current.paused) return;
          if (type === 'pointerdown' || type === 'pointermove') propsRef.current.onInput?.();
          if (type === 'pointerdown') {
            host.setPointerCapture?.(e.pointerId);
            begin();
          }
          fn(toWorld(e));
        };
        host.addEventListener(type, h);
        offs.push(() => host.removeEventListener(type, h));
      };
      on('pointerdown', (p) => scene.pointerDown?.(p));
      on('pointermove', (p) => scene.pointerMove?.(p));
      on('pointerup', (p) => scene.pointerUp?.(p));
      on('pointercancel', (p) => scene.pointerUp?.(p));
    })();

    return () => {
      disposed = true;
      keepAlive.stop();
      offs.forEach((off) => off());
      sceneRef.current?.destroy?.();
      sceneRef.current = null;
      app?.destroy({ removeView: true }, { children: true });
      floats.replaceChildren();
    };
  }, []);

  const onKey = (e: KeyboardEvent) => {
    const steer = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    if (e.key !== ' ' && e.key !== 'Enter' && !steer) return;
    e.preventDefault();
    if (propsRef.current.paused) return;
    propsRef.current.onInput?.();
    beginRef.current();
    if (steer) sceneRef.current?.steer?.(steer);
    else if (!e.repeat) sceneRef.current?.action?.();
  };

  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') sceneRef.current?.release?.();
  };

  return (
    <div ref={hostRef} tabIndex={0} role="application" aria-label={label} onKeyDown={onKey} onKeyUp={onKeyUp} className={cn(styles.stage, className)}>
      <div ref={floatsRef} className={styles.floats} aria-hidden="true" />
    </div>
  );
}
