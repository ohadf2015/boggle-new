import type { Container, Sprite } from 'pixi.js';
import { Easing, type TweenManager } from '@/lib/gameEngine/Tween';
import { PADS } from '@/shared/td/map';
import type { TdEvent, TdState } from '@/shared/td/types';
import { FX, type Fx } from './tdFx';
import type { ProcTextures } from './tdTextures';

type Pixi = typeof import('pixi.js');
type FireEvent = Extract<TdEvent, { type: 'fire' }>;
type HitEvent = Extract<TdEvent, { type: 'hit' }>;

interface Hooks {
  shake: (intensity: number, seconds: number) => void;
  hitStop: (ms: number) => void;
  /** world point of a tower's top, where its shot leaves */
  muzzle: (pad: number) => { x: number; y: number };
}

/** Muzzle flashes, impact bursts, shockwaves, scorch and crit pops: the weight of every shot. */
export function createImpacts(pixi: Pixi, layer: Container, ground: Container, fx: Fx, tex: ProcTextures, tweens: TweenManager, reduced: boolean, hooks: Hooks) {
  const live = new Set<Sprite>();
  const track = (s: Sprite) => {
    live.add(s);
    return () => {
      live.delete(s);
      if (!s.destroyed) s.destroy();
    };
  };

  function ring(x: number, y: number, color: number, radius: number, duration = 0.35, alpha = 0.95, parent: Container = layer): void {
    const s = new pixi.Sprite(tex.ring);
    s.anchor.set(0.5);
    s.blendMode = 'add';
    s.tint = color;
    s.position.set(x, y);
    parent.addChild(s);
    const done = track(s);
    tweens.add({
      from: 0,
      to: 1,
      duration: reduced ? 0.15 : duration,
      easing: Easing.easeOutCubic,
      onUpdate: (k) => {
        const r = radius * (0.25 + 0.75 * k) * 2;
        s.width = r;
        s.height = r * 0.5;
        s.alpha = alpha * (1 - k);
      },
      onComplete: done,
    });
  }

  function pop(x: number, y: number, text: string, color: number): void {
    const n = new pixi.Text({
      text,
      style: { fontFamily: 'Fredoka, Rubik, sans-serif', fontWeight: '900', fontSize: 20, fill: color, stroke: { color: 0x14102a, width: 5 } },
      resolution: 2,
    });
    n.anchor.set(0.5);
    n.position.set(x, y);
    n.rotation = ((x * 13) % 7) / 40 - 0.08;
    layer.addChild(n);
    tweens.add({
      from: 0,
      to: 1,
      duration: 0.6,
      onUpdate: (k) => {
        n.scale.set(k < 0.2 ? Easing.easeOutBack(k / 0.2) * 1.3 : 1.3 - (k - 0.2) * 0.4);
        n.y = y - 16 * k;
        n.alpha = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
      },
      onComplete: () => n.destroy(),
    });
  }

  /** A burning patch the firebomb leaves on the road. */
  function flame(x: number, y: number, r: number): void {
    const s = new pixi.Sprite(tex.glow);
    s.anchor.set(0.5);
    s.blendMode = 'add';
    s.tint = 0xff6a1f;
    s.position.set(x, y);
    ground.addChild(s);
    const done = track(s);
    let tick = 0;
    tweens.add({
      from: 0,
      to: 1,
      duration: 1.8,
      onUpdate: (k) => {
        const flicker = 0.85 + 0.15 * Math.sin(k * 60);
        s.width = r * 2 * flicker;
        s.height = r * flicker;
        s.alpha = 0.55 * (1 - k);
        if (++tick % 6 === 0) fx.burst(FX.ember, x + Math.sin(tick) * r * 0.5, y - 4, 2);
      },
      onComplete: done,
    });
  }

  function muzzle(e: FireEvent, s: TdState): void {
    const top = hooks.muzzle(e.pad);
    const aim = s.towers[e.pad]?.aim ?? Math.PI / 2;
    const ax = Math.cos(aim);
    const ay = Math.sin(aim) * 0.6;
    const at = { x: top.x + ax * 14, y: top.y + ay * 10 };
    switch (e.tower) {
      case 'cannon': {
        const mortar = e.branch === 0;
        fx.flash(at.x, at.y, e.branch === 1 ? 0xff7a2a : 0xffd27a, mortar ? 90 : 64);
        fx.burst(FX.smoke, at.x, at.y - (mortar ? 10 : 0), mortar ? 8 : 5);
        ring(at.x, at.y + 6, 0xfff0c0, mortar ? 46 : 30, 0.25, 0.6);
        if (mortar) hooks.shake(1.6, 0.12);
        break;
      }
      case 'arrow':
        fx.flash(at.x, at.y, e.branch === 0 ? 0xd8ff9a : 0xfff1c9, e.branch === 1 ? 28 : 36);
        break;
      case 'frost':
        if (e.branch === 1) {
          const p = PADS[e.pad]!;
          ring(p.x, p.y, 0xbff1ff, 120, 0.6, 0.7, ground);
          fx.burst(FX.ice, top.x, top.y + 6, 8);
        } else fx.flash(at.x, at.y, 0x8fe6ff, 44);
        break;
      case 'mage':
        fx.flash(top.x, top.y - 6, e.branch === 1 ? 0xffd36b : e.branch === 0 ? 0x9fd8ff : 0xd27bff, 70);
        fx.burst(FX.arcane, top.x, top.y - 6, 4);
        break;
      default:
        break;
    }
  }

  function hit(e: HitEvent): void {
    const big = !!e.crit;
    switch (e.tower) {
      case 'arrow':
        fx.burst(FX.chips, e.x, e.y - 14, big ? 10 : 5);
        fx.flash(e.x, e.y - 14, big ? 0xffb347 : 0xfff1c9, big ? 90 : 46);
        if (big) {
          ring(e.x, e.y - 12, 0xff6a3d, 40, 0.3);
          fx.burst(FX.sparkle, e.x, e.y - 22, 8);
          pop(e.x, e.y - 52, 'CRIT!', 0xffd34d);
          hooks.hitStop(45);
          hooks.shake(2, 0.1);
        }
        break;
      case 'cannon': {
        const r = Math.max(30, e.splash);
        fx.flash(e.x, e.y - 10, 0xfff3b0, r * 2.6);
        fx.burst(FX.boom, e.x, e.y - 12, e.branch === 0 ? 36 : 24);
        fx.burst(FX.debris, e.x, e.y - 6, e.branch === 0 ? 14 : 9);
        fx.burst(FX.smoke, e.x, e.y - 14, 8);
        ring(e.x, e.y, 0xffe2a8, r * 1.2, 0.4);
        ring(e.x, e.y, 0xffffff, r * 0.7, 0.22, 0.6);
        fx.scorch(e.x, e.y, r * 1.6);
        if (e.branch === 1) flame(e.x, e.y, r * 0.9);
        hooks.shake(e.branch === 0 ? 4.5 : 2.6, e.branch === 0 ? 0.22 : 0.14);
        if (e.branch === 0) hooks.hitStop(35);
        break;
      }
      case 'frost':
        if (e.branch === 1) break;
        fx.burst(e.branch === 0 ? FX.shards : FX.ice, e.x, e.y - 14, e.branch === 0 ? 14 : 10);
        fx.flash(e.x, e.y - 10, 0x9fe8ff, e.splash ? e.splash * 2.6 : 60);
        ring(e.x, e.y, 0xcff6ff, Math.max(28, e.splash), 0.35, 0.8);
        break;
      case 'mage': {
        const color = e.branch === 1 ? 0xffc44a : e.branch === 0 ? 0x9fd8ff : 0xe08bff;
        fx.burst(FX.arcane, e.x, e.y - 16, 12);
        fx.flash(e.x, e.y - 14, color, 96);
        ring(e.x, e.y - 6, color, 36, 0.3);
        if (e.branch === 1) ring(e.x, e.y - 6, 0xfff3b0, 60, 0.45, 0.6);
        break;
      }
      default:
        fx.burst(FX.clash, e.x, e.y - 12, 5);
    }
  }

  return {
    ring,
    pop,
    muzzle,
    hit,
    destroy: () => {
      for (const s of live) if (!s.destroyed) s.destroy();
      live.clear();
    },
  };
}

export type Impacts = ReturnType<typeof createImpacts>;
