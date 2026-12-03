'use client';

import { useEffect, useRef, type MutableRefObject, type RefObject } from 'react';
import type { Application } from 'pixi.js';
import { keepRafLoopAlive, restartPixiTicker } from '@/lib/native/foregroundResume';
import { createFixedStep } from '@/lib/holidays/arcade/kit/fixedStep';
import type { Point, TdEvent, TdState } from '@/shared/td/types';

export interface StageControls {
  /** game seconds per real second: 0 paused, 0.25 slow motion, 1, 2 */
  scale: () => number;
  selected: number | null;
  /** events produced by player commands outside the step loop, drained every frame */
  outbox: TdEvent[];
  /** what the slow-motion camera leans toward, when anything */
  focus: () => Point | null;
  /** what a mini tutorial is pointing at */
  highlight: import('../tdTips').TipTarget | null;
  /** a right answer is being celebrated: keep the slow motion but bring the colour back */
  vivid: boolean;
}

interface Props {
  game: MutableRefObject<TdState>;
  controls: MutableRefObject<StageControls>;
  reduced: boolean;
  label: string;
  coinTarget: RefObject<HTMLElement | null>;
  onEvents: (events: TdEvent[]) => void;
  onPadTap: (pad: number | null) => void;
  onCoin: () => void;
}

/** The camera frames the playable area (every pad fits inside it), not the painted edges. */
const FIT = { x: 14, y: 20, w: 572, h: 780 };

export default function TdStage({ game, controls, reduced, label, coinTarget, onEvents, onPadTap, onCoin }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const cb = useRef({ onEvents, onPadTap, onCoin });
  cb.current = { onEvents, onPadTap, onCoin };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    let disposed = false;
    let app: Application | null = null;
    let destroyScene: (() => void) | null = null;
    const offs: Array<() => void> = [];
    const keepAlive = keepRafLoopAlive(() => restartPixiTicker(app));

    void (async () => {
      const [pixi, { createTdScene }, { ScreenShake }, { step }, { ART_NAMES, tdArt }, motion, { createSlowMo }] = await Promise.all([
        import('pixi.js'),
        import('./tdScene'),
        import('@/lib/gameEngine/ScreenShake'),
        import('@/shared/td/engine'),
        import('./tdTextures'),
        import('./tdMotion'),
        import('./tdSlowMo'),
      ]);
      const created = new pixi.Application();
      await created.init({ backgroundAlpha: 0, antialias: true, resizeTo: host, resolution: Math.min(window.devicePixelRatio || 1, 2), autoDensity: true });
      if (disposed) {
        created.destroy({ removeView: true });
        return;
      }
      app = created;
      host.prepend(created.canvas);
      await pixi.Assets.load(ART_NAMES.map(tdArt)).catch(() => undefined);
      if (disposed) return;

      const surround = new pixi.TilingSprite({ texture: pixi.Assets.get(tdArt('canopy')) ?? pixi.Texture.EMPTY, width: 1, height: 1 });
      surround.tint = 0x9aa79a;
      const SURROUND_W = 2000;
      const world = new pixi.Container();
      const coins = new pixi.Container();
      created.stage.addChild(surround, world, coins);
      const slowMo = await createSlowMo(pixi, created.stage, world, reduced);
      if (disposed) return;
      const view = { scale: 1, x: 0, y: 0 };
      const shaker = new ScreenShake();
      let stopMs = 0;
      let selected: number | null = null;
      const toWorld = (cx: number, cy: number) => ({ x: (cx - world.position.x) / world.scale.x, y: (cy - world.position.y) / world.scale.y });
      const scene = createTdScene(pixi, world, coins, reduced, {
        shake: (intensity, seconds) => {
          if (!reduced) shaker.shake({ intensity, duration: seconds, decay: 'exponential' });
        },
        hitStop: (ms) => {
          if (!reduced) stopMs = Math.max(stopMs, ms);
        },
        coinTarget: () => {
          const el = coinTarget.current;
          if (!el) return { x: 40, y: 20 };
          const r = el.getBoundingClientRect();
          const h = host.getBoundingClientRect();
          return toWorld(r.left + r.width / 2 - h.left, r.top + r.height / 2 - h.top);
        },
        onCoin: () => cb.current.onCoin(),
      });
      destroyScene = () => {
        scene.destroy();
        slowMo.destroy();
      };

      const layout = () => {
        const { width: w, height: h } = created.screen;
        view.scale = Math.min(w / FIT.w, h / FIT.h);
        view.x = (w - FIT.w * view.scale) / 2 - FIT.x * view.scale;
        view.y = (h - FIT.h * view.scale) / 2 - FIT.y * view.scale;
        world.scale.set(view.scale);
        coins.scale.set(view.scale);
        surround.width = w;
        surround.height = h;
        surround.tileScale.set((view.scale * SURROUND_W) / Math.max(1, surround.texture.width));
      };
      layout();
      created.renderer.on('resize', layout);
      offs.push(() => created.renderer.off('resize', layout));

      let pending: TdEvent[] = [];
      let timeScale = 1;
      const loop = createFixedStep(() => {
        const events = step(game.current);
        if (events.length) pending = pending.concat(events);
      });
      created.ticker.add((ticker) => {
        keepAlive.beat();
        const frame = Math.min(ticker.deltaMS, 100);
        shaker.update(frame / 1000);
        const over = game.current.phase === 'won' || game.current.phase === 'lost';
        const target = document.hidden ? 0 : controls.current.scale();
        const before = timeScale;
        timeScale = motion.approachScale(timeScale, target, frame / 1000);
        const mix = reduced ? 0 : motion.slowMoMix(timeScale === 0 ? before : timeScale) * (target === 0 && !over ? 0 : 1);
        const cam = slowMo.update(mix, frame / 1000, controls.current.focus(), created.screen, view, controls.current.vivid);
        world.scale.set(view.scale * cam.zoom);
        world.position.set(cam.x + shaker.offset.x * view.scale, cam.y + shaker.offset.y * view.scale);
        coins.scale.copyFrom(world.scale);
        coins.position.copyFrom(world.position);
        surround.tilePosition.set(
          world.position.x + (300 - SURROUND_W / 2) * view.scale,
          world.position.y + (400 - (SURROUND_W * surround.texture.height) / surround.texture.width / 2) * view.scale,
        );
        scene.setHint(controls.current.highlight);
        if (controls.current.selected !== selected) {
          selected = controls.current.selected;
          scene.setSelected(selected, game.current);
        }
        let scale = timeScale;
        if (stopMs > 0) {
          stopMs -= frame;
          scale *= 0.08;
        }
        loop.advance(frame, scale);
        if (controls.current.outbox.length) {
          pending = controls.current.outbox.concat(pending);
          controls.current.outbox = [];
        }
        if (pending.length) {
          scene.handle(pending, game.current);
          cb.current.onEvents(pending);
          pending = [];
        }
        scene.render(game.current, over ? frame / 1000 : (frame / 1000) * scale, frame / 1000);
      });

      const down = (e: PointerEvent) => {
        const r = host.getBoundingClientRect();
        const p = toWorld(e.clientX - r.left, e.clientY - r.top);
        cb.current.onPadTap(scene.padAt(p.x, p.y));
      };
      host.addEventListener('pointerdown', down);
      offs.push(() => host.removeEventListener('pointerdown', down));
    })();

    return () => {
      disposed = true;
      keepAlive.stop();
      offs.forEach((off) => off());
      destroyScene?.();
      app?.destroy({ removeView: true }, { children: true });
    };
  }, [game, controls, reduced, coinTarget]);

  return <div ref={hostRef} role="application" aria-label={label} className="absolute inset-0 touch-none select-none" data-testid="td-stage" />;
}
