import type { Container, Sprite } from 'pixi.js';
import { Easing, type TweenManager } from '@/lib/gameEngine/Tween';
import { CASTLE, WORLD_H, WORLD_W } from '@/shared/td/map';
import type { Point } from '@/shared/td/types';
import { FX, type Fx } from './tdFx';
import type { Impacts } from './tdImpact';
import { nextVariant } from './tdMotion';
import type { ProcTextures } from './tdTextures';
import type { World } from './tdWorld';

type Pixi = typeof import('pixi.js');

interface Hooks {
  shake: (intensity: number, seconds: number) => void;
  hitStop: (ms: number) => void;
}

const jitter = (n: number) => (Math.random() * 2 - 1) * n;
const RUNE = 0xd8b4ff;

/**
 * The big beats: a right answer, a wrong one, victory and defeat. Each has several variants with
 * random spread and never plays the same variant twice in a row. Runs on real time, so it keeps
 * moving while the game is slowed or over.
 */
export function createMoments(pixi: Pixi, world: World, fx: Fx, impacts: Impacts, tex: ProcTextures, tweens: TweenManager, reduced: boolean, hooks: Hooks) {
  const last = { success: -1, fail: -1, victory: -1, defeat: -1 };
  const owned = new Set<Sprite>();
  const later = (delay: number, run: () => void) => tweens.add({ from: 0, to: 1, delay, duration: 0.001, onUpdate: () => {}, onComplete: run });
  const glow = (color: number, parent: Container = world.fx) => {
    const s = new pixi.Sprite(tex.glow);
    s.anchor.set(0.5);
    s.blendMode = 'add';
    s.tint = color;
    parent.addChild(s);
    owned.add(s);
    return s;
  };
  const drop = (s: Sprite) => {
    owned.delete(s);
    if (!s.destroyed) s.destroy();
  };

  /** A column of light slamming down onto a point. */
  function pillar(x: number, y: number, color: number, delay: number): void {
    later(delay, () => {
      const beam = glow(color);
      beam.anchor.set(0.5, 1);
      beam.position.set(x, y);
      tweens.add({
        from: 0,
        to: 1,
        duration: 0.5,
        onUpdate: (k) => {
          beam.width = 46 * (1 - k) + 8;
          beam.height = 420 * Easing.easeOutCubic(Math.min(1, k * 3));
          beam.alpha = 1 - k;
        },
        onComplete: () => drop(beam),
      });
      impacts.ring(x, y, color, 70, 0.45);
      fx.burst(FX.sparkle, x, y - 20, 10);
      fx.flash(x, y - 16, color, 150);
    });
  }

  function success(at: Point, carriers: Point[]): void {
    const v = (last.success = nextVariant(3, last.success));
    const targets = carriers.length ? carriers.slice(0, 8) : [at];
    hooks.shake(6 + jitter(2), 0.35);
    if (reduced) {
      fx.flash(at.x, at.y - 20, RUNE, 260);
      return;
    }
    if (v === 0) targets.forEach((p, i) => pillar(p.x + jitter(4), p.y, i % 2 ? 0xffffff : RUNE, i * 0.07 + Math.random() * 0.05));
    else if (v === 1) {
      for (let i = 0; i < 3; i++) later(i * 0.1, () => impacts.ring(at.x, at.y, i === 1 ? 0xffffff : RUNE, 110 + i * 70 + jitter(20), 0.6, 0.9));
      fx.burst(FX.arcane, at.x, at.y - 20, 30);
      targets.forEach((p, i) => later(0.25 + i * 0.05, () => fx.burst(FX.sparkle, p.x, p.y - 20, 8)));
    } else {
      const spin = glow(RUNE);
      spin.texture = tex.ring;
      spin.position.set(at.x, at.y - 10);
      tweens.add({
        from: 0,
        to: 1,
        duration: 0.55,
        easing: Easing.easeInQuad,
        onUpdate: (k) => {
          spin.width = 260 * (1 - k) + 20;
          spin.height = spin.width * 0.5;
          spin.rotation = k * 3;
          spin.alpha = 0.4 + 0.6 * k;
        },
        onComplete: () => {
          drop(spin);
          fx.flash(at.x, at.y - 16, 0xffffff, 320);
          fx.burst(FX.fire, at.x, at.y - 16, 26);
          targets.forEach((p) => fx.burst(FX.sparkle, p.x, p.y - 20, 6));
          hooks.hitStop(60);
        },
      });
    }
  }

  function fail(at: Point): void {
    const v = (last.fail = nextVariant(3, last.fail));
    hooks.shake(4 + jitter(1.5), 0.25);
    const red = glow(0xff3366);
    red.position.set(WORLD_W / 2, WORLD_H / 2);
    red.width = WORLD_W * 1.6;
    red.height = WORLD_H * 1.4;
    tweens.add({ from: 0.35, to: 0, duration: 0.6, onUpdate: (a) => (red.alpha = a), onComplete: () => drop(red) });
    if (reduced) return;
    if (v === 0) fx.burst(FX.shards, at.x, at.y - 30, 18);
    else if (v === 1) {
      fx.burst(FX.smoke, at.x, at.y - 20, 14);
      impacts.pop(at.x + jitter(10), at.y - 50, '✕', 0xff3366);
    } else {
      for (let i = 0; i < 3; i++) later(i * 0.08, () => impacts.ring(at.x + jitter(30), at.y + jitter(10), 0x7a7a90, 50 + i * 20, 0.35, 0.7));
      fx.burst(FX.poof, at.x, at.y - 20, 14);
    }
  }

  function firework(x: number, y: number, color: string, delay: number): void {
    later(delay, () => {
      fx.burst({ ...FX.sparkle, colors: [color, 'ffffff'], particlesPerWave: 22, maxParticles: 30, speed: { min: 120, max: 260 }, gravity: { x: 0, y: 120 }, lifetime: { min: 0.6, max: 1.1 } }, x, y, 22);
      fx.flash(x, y, parseInt(color, 16), 160);
      impacts.ring(x, y, parseInt(color, 16), 60, 0.5, 0.8);
    });
  }

  function victory(): void {
    const v = (last.victory = nextVariant(3, last.victory));
    const colors = ['bfff00', 'ff1493', '00ffff', 'ffe135'];
    hooks.shake(3, 0.3);
    const rays = glow(0xfff3b0, world.ground);
    rays.position.set(CASTLE.x, CASTLE.y - 40);
    tweens.add({ from: 0, to: 1, duration: 2.6, onUpdate: (k) => { rays.width = 520 * Easing.easeOutCubic(Math.min(1, k * 2)); rays.height = rays.width * 0.8; rays.alpha = 0.7 * (1 - k * 0.6); }, onComplete: () => drop(rays) });
    if (reduced) return;
    if (v === 0) for (let i = 0; i < 9; i++) firework(80 + Math.random() * 440, 120 + Math.random() * 360, colors[i % 4]!, i * 0.22 + Math.random() * 0.1);
    else if (v === 1) for (let i = 0; i < 6; i++) later(i * 0.2, () => fx.burst(FX.confetti, 60 + Math.random() * 480, -10, 30));
    else for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      firework(CASTLE.x + Math.cos(a) * (120 + i * 8), CASTLE.y - 120 + Math.sin(a) * 90, colors[i % 4]!, i * 0.12);
    }
    fx.burst(FX.sparkle, CASTLE.x, CASTLE.y - 60, 20);
  }

  /** The castle is smashed: impact, red flash, the keep shakes, cracks, tilts and sinks into smoke. */
  function defeat(byBoss: boolean): void {
    const v = (last.defeat = nextVariant(3, last.defeat));
    const castle = world.castle;
    const gate = { x: CASTLE.x, y: CASTLE.y + 10 };
    hooks.hitStop(byBoss ? 260 : 120);
    hooks.shake(byBoss ? 22 : 12, 1.1);
    fx.flash(gate.x, gate.y - 30, 0xffffff, 420);
    fx.flash(gate.x, gate.y - 30, 0xff3366, 520, true);
    impacts.ring(gate.x, gate.y, 0xff6a4a, 220, 0.8, 1, world.ground);
    const red = glow(0xff2244, world.fx);
    red.position.set(WORLD_W / 2, WORLD_H / 2);
    red.width = WORLD_W * 1.8;
    red.height = WORLD_H * 1.6;
    tweens.add({ from: 0, to: 1, duration: 2.2, onUpdate: (k) => (red.alpha = 0.55 * Math.sin(Math.PI * Math.min(1, k * 1.4)) + 0.15 * k) });
    if (castle.destroyed) return;
    const x0 = castle.x;
    const y0 = castle.y;
    const sx = castle.scale.x;
    const sy = castle.scale.y;
    const side = v === 1 ? -1 : 1;
    castle.tint = 0xff9a9a;
    tweens.add({
      from: 0,
      to: 1,
      delay: 0.25,
      duration: reduced ? 0.3 : 1.8,
      easing: Easing.easeInQuad,
      onUpdate: (k) => {
        if (castle.destroyed) return;
        const rumble = reduced ? 0 : Math.sin(k * 90) * 3 * (1 - k);
        castle.x = x0 + rumble + (v === 2 ? 0 : side * 14 * k);
        castle.y = y0 + 34 * k * k;
        castle.rotation = v === 2 ? 0 : side * 0.16 * k;
        castle.scale.set(sx * (1 + 0.06 * k), sy * (1 - 0.32 * k * k));
        castle.tint = k > 0.5 ? 0x6a5a5a : 0xff9a9a;
        castle.alpha = 1 - 0.35 * k;
      },
    });
    if (reduced) return;
    for (let i = 0; i < 8; i++) {
      later(0.2 + i * 0.18, () => {
        fx.burst(FX.debris, gate.x + jitter(60), gate.y - 60 + jitter(30), 12);
        fx.burst(FX.smoke, gate.x + jitter(50), gate.y - 40, 10);
        if (v === 0 || i % 2) fx.burst(FX.fire, gate.x + jitter(40), gate.y - 50, 12);
        hooks.shake(6, 0.2);
      });
    }
  }

  return {
    success,
    fail,
    victory,
    defeat,
    destroy: () => {
      owned.forEach((s) => !s.destroyed && s.destroy());
      owned.clear();
    },
  };
}
