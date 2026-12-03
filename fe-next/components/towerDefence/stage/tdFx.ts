import type { Container, Sprite, Text } from 'pixi.js';
import type { ParticlePool } from '@/lib/gameEngine/ParticleSystem';
import { Easing, type TweenManager } from '@/lib/gameEngine/Tween';
import type { ParticleConfig } from '@/lib/gameEngine/types';
import { tdArt, type ProcTextures } from './tdTextures';

type Pixi = typeof import('pixi.js');

const preset = (p: Partial<ParticleConfig> & Pick<ParticleConfig, 'colors'>): ParticleConfig => ({
  maxParticles: 24,
  frequency: 0.001,
  emitterLifetime: 0.05,
  particlesPerWave: 12,
  lifetime: { min: 0.25, max: 0.55 },
  speed: { min: 60, max: 180 },
  gravity: { x: 0, y: 260 },
  scale: { start: 0.6, end: 0 },
  alpha: { start: 1, end: 0 },
  spawnShape: 'burst',
  spawnConfig: { directions: 12 },
  ...p,
});

export const FX = {
  dust: preset({ colors: ['d9c39a', 'b39566', '8a7050'], gravity: { x: 0, y: -30 }, speed: { min: 30, max: 90 }, scale: { start: 0.9, end: 1.6 }, alpha: { start: 0.7, end: 0 }, lifetime: { min: 0.4, max: 0.8 } }),
  chips: preset({ colors: ['fff1c9', 'c79b5a'], particlesPerWave: 6, speed: { min: 80, max: 160 }, scale: { start: 0.35, end: 0 }, shape: 'rect' }),
  boom: preset({ maxParticles: 40, particlesPerWave: 26, colors: ['fff3b0', 'ffb347', 'ff6b2d', '5a4636'], speed: { min: 90, max: 260 }, scale: { start: 0.9, end: 0 }, blendMode: 'add' }),
  smoke: preset({ colors: ['efe6d8', 'b8aea0', '7d7368'], gravity: { x: 0, y: -50 }, speed: { min: 20, max: 70 }, scale: { start: 1.2, end: 2.4 }, alpha: { start: 0.6, end: 0 }, lifetime: { min: 0.5, max: 0.9 }, particlesPerWave: 10 }),
  ice: preset({ colors: ['ffffff', 'bff1ff', '6fd6ff'], shape: 'diamond', speed: { min: 60, max: 170 }, scale: { start: 0.55, end: 0 }, blendMode: 'add' }),
  arcane: preset({ colors: ['ffffff', 'f0a8ff', 'b25cff'], shape: 'star', gravity: { x: 0, y: -40 }, speed: { min: 50, max: 150 }, scale: { start: 0.6, end: 0 }, blendMode: 'add' }),
  poof: preset({ maxParticles: 30, particlesPerWave: 16, colors: ['ffffff', 'e9e1ff', 'b9a8e8'], gravity: { x: 0, y: -60 }, speed: { min: 40, max: 130 }, scale: { start: 1.1, end: 0 }, lifetime: { min: 0.3, max: 0.6 } }),
  sparkle: preset({ colors: ['fff7b0', 'ffd34d', 'ffffff'], shape: 'star', gravity: { x: 0, y: -80 }, particlesPerWave: 10, scale: { start: 0.5, end: 0 }, blendMode: 'add' }),
  clash: preset({ colors: ['ffffff', 'ffe08a'], particlesPerWave: 5, speed: { min: 90, max: 200 }, scale: { start: 0.3, end: 0 }, shape: 'rect', blendMode: 'add' }),
  debris: preset({ maxParticles: 30, particlesPerWave: 14, colors: ['6b4a2b', '8a6a44', '3d2a1a', 'a89070'], shape: 'rect', speed: { min: 140, max: 300 }, gravity: { x: 0, y: 900 }, scale: { start: 0.55, end: 0.25 }, lifetime: { min: 0.45, max: 0.8 }, rotationSpeed: { min: -720, max: 720 } }),
  ember: preset({ maxParticles: 20, particlesPerWave: 2, colors: ['fff3b0', 'ff8a3d', 'ff3d1f'], speed: { min: 10, max: 40 }, gravity: { x: 0, y: -90 }, scale: { start: 0.4, end: 0 }, lifetime: { min: 0.25, max: 0.45 }, blendMode: 'add' }),
  frostTrail: preset({ maxParticles: 20, particlesPerWave: 2, colors: ['ffffff', 'cff6ff'], shape: 'diamond', speed: { min: 5, max: 30 }, gravity: { x: 0, y: 40 }, scale: { start: 0.3, end: 0 }, lifetime: { min: 0.2, max: 0.4 }, blendMode: 'add' }),
  arcaneTrail: preset({ maxParticles: 20, particlesPerWave: 2, colors: ['ffffff', 'f0a8ff'], shape: 'star', speed: { min: 5, max: 30 }, gravity: { x: 0, y: -20 }, scale: { start: 0.35, end: 0 }, lifetime: { min: 0.2, max: 0.4 }, blendMode: 'add' }),
  shards: preset({ maxParticles: 30, particlesPerWave: 16, colors: ['ffffff', 'bff1ff', '6fd6ff', '3aa8e0'], shape: 'diamond', speed: { min: 120, max: 280 }, gravity: { x: 0, y: 500 }, scale: { start: 0.8, end: 0.1 }, lifetime: { min: 0.35, max: 0.7 }, rotationSpeed: { min: -400, max: 400 } }),
  confetti: preset({ maxParticles: 80, particlesPerWave: 40, colors: ['bfff00', 'ff1493', '00ffff', 'ffe135', 'ffffff'], shape: 'rect', speed: { min: 160, max: 420 }, gravity: { x: 0, y: 380 }, scale: { start: 0.6, end: 0.4 }, lifetime: { min: 0.9, max: 1.6 }, rotationSpeed: { min: -540, max: 540 } }),
  fire: preset({ maxParticles: 60, particlesPerWave: 40, colors: ['fff7c0', 'ffbf3d', 'ff5a1f', '3d2a22'], speed: { min: 120, max: 340 }, scale: { start: 1.3, end: 0 }, lifetime: { min: 0.4, max: 0.9 }, blendMode: 'add' }),
};

export class Fx {
  private numbers: Text[] = [];
  private coins = 0;
  private lastNumber = 0;
  private lastText = '';

  constructor(
    private pixi: Pixi,
    private layer: Container,
    private ground: Container,
    private coinLayer: Container,
    private tex: ProcTextures,
    private tweens: TweenManager,
    private particles: ParticlePool,
    private reduced: boolean,
  ) {}

  burst(p: ParticleConfig, x: number, y: number, count?: number): void {
    if (!this.reduced) this.particles.burst(p, x, y, count);
  }

  flash(x: number, y: number, color: number, size: number, ring = false): void {
    const s = new this.pixi.Sprite(ring ? this.tex.ring : this.tex.glow);
    s.anchor.set(0.5);
    s.blendMode = 'add';
    s.tint = color;
    s.position.set(x, y);
    this.layer.addChild(s);
    const base = size / 128;
    this.tweens.add({
      from: 0,
      to: 1,
      duration: ring ? 0.35 : 0.18,
      easing: Easing.easeOutCubic,
      onUpdate: (k) => {
        s.scale.set(base * (ring ? 0.3 + k : 0.6 + 0.6 * k), base * (ring ? 0.3 + k : 0.6 + 0.6 * k) * (ring ? 0.5 : 1));
        s.alpha = 1 - k;
      },
      onComplete: () => s.destroy(),
    });
  }

  number(x: number, y: number, text: string, color: number, big = false): void {
    const now = performance.now();
    if (this.numbers.length >= 7 || (!big && now - this.lastNumber < 90) || (text === this.lastText && now - this.lastNumber < 250)) return;
    this.lastNumber = now;
    this.lastText = text;
    const n = new this.pixi.Text({
      text,
      style: { fontFamily: 'Fredoka, Rubik, sans-serif', fontWeight: '900', fontSize: big ? 22 : 15, fill: color, stroke: { color: 0x14102a, width: 4 } },
      resolution: 2,
    });
    n.anchor.set(0.5);
    n.position.set(x + ((x * 7) % 9) - 4, y);
    this.layer.addChild(n);
    this.numbers.push(n);
    this.tweens.add({
      from: 0,
      to: 1,
      duration: 0.7,
      onUpdate: (k) => {
        n.y = y - 18 * Easing.easeOutCubic(k) - 6;
        n.scale.set(k < 0.15 ? 0.6 + k * 4 : 1.2 - Math.min(0.2, k));
        n.alpha = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
      },
      onComplete: () => {
        this.numbers = this.numbers.filter((m) => m !== n);
        n.destroy();
      },
    });
  }

  coin(x: number, y: number, to: { x: number; y: number }, onArrive: () => void, delay = 0): void {
    if (this.coins >= 6) return;
    this.coins++;
    const s = new this.pixi.Sprite(this.pixi.Assets.get(tdArt('coin')) ?? this.pixi.Texture.WHITE);
    s.anchor.set(0.5);
    s.visible = delay === 0;
    const base = 16 / s.texture.width;
    s.scale.set(base);
    s.position.set(x, y);
    this.coinLayer.addChild(s);
    const lift = 40 + ((x * 13) % 30);
    this.tweens.add({
      from: 0,
      to: 1,
      delay,
      duration: this.reduced ? 0.25 : 0.75,
      easing: Easing.easeInOutCubic,
      onUpdate: (k) => {
        s.visible = true;
        s.x = x + (to.x - x) * k;
        s.y = y + (to.y - y) * k - Math.sin(Math.PI * Math.min(1, k * 1.4)) * lift;
        s.scale.set(base * (1 + 0.4 * Math.sin(Math.PI * k)), base * Math.abs(Math.cos(k * 9)) + base * 0.15);
      },
      onComplete: () => {
        this.coins--;
        s.destroy();
        onArrive();
      },
    });
  }

  scorch(x: number, y: number, size: number): void {
    const s = new this.pixi.Sprite(this.tex.shadow);
    s.anchor.set(0.5);
    s.tint = 0x2a1408;
    s.width = size;
    s.height = size * 0.5;
    s.position.set(x, y);
    this.ground.addChild(s);
    this.tweens.add({ from: 1, to: 0, delay: 2, duration: 3, onUpdate: (a) => (s.alpha = a), onComplete: () => s.destroy() });
  }

  /** Meteor streaks in from the upper right with a growing shadow, landing on (x, y). */
  meteor(x: number, y: number, seconds: number, air: Container): void {
    const rock = new this.pixi.Sprite(this.pixi.Assets.get(tdArt('meteor')) ?? this.pixi.Texture.WHITE);
    rock.anchor.set(0.3, 0.75);
    rock.scale.set(150 / rock.texture.width);
    const trail = new this.pixi.Sprite(this.tex.glow);
    trail.anchor.set(0.05, 0.5);
    trail.blendMode = 'add';
    trail.tint = 0xff8a3d;
    trail.rotation = Math.atan2(-460, 260);
    trail.width = 260;
    trail.height = 70;
    air.addChild(trail, rock);
    const shadow = new this.pixi.Sprite(this.tex.shadow);
    shadow.anchor.set(0.5);
    shadow.position.set(x, y);
    const target = new this.pixi.Sprite(this.tex.ring);
    target.anchor.set(0.5);
    target.tint = 0xff4a2a;
    target.position.set(x, y);
    const core = new this.pixi.Sprite(this.tex.glow);
    core.anchor.set(0.5);
    core.blendMode = 'add';
    core.tint = 0xff5a2a;
    core.position.set(x, y);
    this.ground.addChild(shadow, core, target);
    this.tweens.add({
      from: 0,
      to: 1,
      duration: seconds,
      easing: Easing.easeInQuad,
      onUpdate: (k) => {
        rock.position.set(x + 260 * (1 - k), y - 460 * (1 - k));
        trail.position.copyFrom(rock.position);
        trail.alpha = 0.6 + 0.4 * k;
        shadow.width = 40 + 100 * k;
        shadow.height = shadow.width * 0.45;
        const r = 60 + 110 * k;
        const pulse = 0.75 + 0.25 * Math.sin(k * 40);
        target.width = r * 2;
        target.height = r;
        target.alpha = pulse;
        core.width = r * 1.6;
        core.height = r * 0.8;
        core.alpha = 0.25 + 0.35 * k;
        if (!this.reduced) {
          this.particles.burst(FX.fire, rock.x + 14, rock.y - 18, 3);
          this.particles.burst(FX.smoke, rock.x + 24, rock.y - 30, 1);
        }
      },
      onComplete: () => {
        rock.destroy();
        trail.destroy();
        shadow.destroy();
        target.destroy();
        core.destroy();
      },
    });
  }

  knights(x: number, y: number, sorted: Container): Sprite {
    const s = new this.pixi.Sprite(this.pixi.Assets.get(tdArt('knights')) ?? this.pixi.Texture.WHITE);
    s.anchor.set(0.5, 0.92);
    const base = 70 / s.texture.width;
    s.position.set(x, y + 6);
    s.zIndex = y + 6;
    sorted.addChild(s);
    this.tweens.add({ from: 0, to: 1, duration: 0.5, easing: Easing.easeOutBack, onUpdate: (k) => s.scale.set(base * (1.4 - 0.4 * k), base * k) });
    return s;
  }

  destroy(): void {
    this.numbers.forEach((n) => n.destroy());
    this.numbers = [];
  }
}
