import type { Container, Sprite, Texture } from 'pixi.js';
import type { TweenManager } from '@/lib/gameEngine/Tween';
import type { Branch, Projectile, TdState, TowerKind } from '@/shared/td/types';
import { shotPose } from './tdMotion';
import { tdArt, type ProcTextures } from './tdTextures';
import { contactShadow } from './tdWorld';

type Pixi = typeof import('pixi.js');

interface ShotStyle {
  art: string;
  w: number;
  arc: number;
  glow: number;
  trail: number;
  /** ghost copies left behind along the path */
  ghosts: number;
  spin: number;
  /** emitted from the shot every frame: smoke for cannons, sparks for magic */
  sparks?: 'fire' | 'arcane' | 'ice';
  sticks?: boolean;
}

const BASE: Record<Exclude<TowerKind, 'barracks'>, ShotStyle> = {
  arrow: { art: 'arrow-shot', w: 40, arc: 26, glow: 0xfff1b0, trail: 0xfff6d8, ghosts: 3, spin: 0, sticks: true },
  cannon: { art: 'cannonball', w: 26, arc: 90, glow: 0xffb050, trail: 0xd8cbb8, ghosts: 4, spin: 9 },
  frost: { art: 'ice-shard', w: 30, arc: 18, glow: 0x9fe9ff, trail: 0xcff6ff, ghosts: 4, spin: 0, sparks: 'ice' },
  mage: { art: 'magic-orb', w: 32, arc: 10, glow: 0xe08bff, trail: 0xd27bff, ghosts: 5, spin: 4, sparks: 'arcane' },
};
/** Tier-3 branches change how a tower fires, not just its numbers. */
const BRANCH: Record<string, Partial<ShotStyle>> = {
  'arrow:0': { w: 54, arc: 48, glow: 0xb8ff6a, trail: 0xe6ffc0, ghosts: 5 },
  'arrow:1': { w: 34, arc: 18, glow: 0xffa36b },
  'cannon:0': { w: 36, arc: 170, glow: 0xffd27a, ghosts: 5 },
  'cannon:1': { w: 28, arc: 80, glow: 0xff5a1f, trail: 0xff8a3d, sparks: 'fire' },
  'frost:0': { w: 40, glow: 0x6fd6ff, ghosts: 5 },
  'mage:0': { glow: 0x7fc8ff, trail: 0xbfe6ff, w: 34 },
  'mage:1': { glow: 0xffc44a, trail: 0xffe08a, w: 38 },
};

export const shotStyle = (tower: TowerKind, branch: Branch | null | undefined): ShotStyle => ({
  ...BASE[tower === 'barracks' ? 'arrow' : tower],
  ...(branch === null || branch === undefined ? {} : BRANCH[`${tower}:${branch}`]),
});

interface ShotView {
  s: Sprite;
  halo: Sprite;
  ghosts: Sprite[];
  shadow: Sprite;
  trail: Array<{ x: number; y: number }>;
  style: ShotStyle;
  angle: number;
  x: number;
  y: number;
  target: number;
  crit: boolean;
}

/** Projectiles: point along the arc's tangent, leave a fading trail, and arrows stick where they land. */
export class ShotLayer {
  private shots = new Map<number, ShotView>();
  private stuck: Sprite[] = [];

  constructor(
    private pixi: Pixi,
    private air: Container,
    private shadows: Container,
    private tex: ProcTextures,
    private tweens: TweenManager,
    private reduced: boolean,
    private hooks: { spark: (kind: 'fire' | 'arcane' | 'ice', x: number, y: number) => void; enemyRoot: (id: number) => Container | null },
  ) {}

  private texOf(name: string): Texture {
    return this.pixi.Assets.get(tdArt(name)) ?? this.pixi.Texture.WHITE;
  }

  private glow(color: number, w: number, h: number, alpha: number): Sprite {
    const g = new this.pixi.Sprite(this.tex.glow);
    g.anchor.set(0.5);
    g.blendMode = 'add';
    g.tint = color;
    g.width = w;
    g.height = h;
    g.alpha = alpha;
    return g;
  }

  private add(p: Projectile): ShotView {
    const style = shotStyle(p.tower, p.branch);
    const s = new this.pixi.Sprite(this.texOf(style.art));
    s.anchor.set(0.5);
    s.scale.set((style.w * (0.85 + p.tier * 0.1) * (p.crit ? 1.25 : 1)) / s.texture.width);
    if (p.crit) s.tint = 0xffd0a0;
    const ghosts = Array.from({ length: this.reduced ? 0 : style.ghosts }, (_, i) => {
      const g = this.glow(p.crit ? 0xff5a3d : style.trail, style.w * (0.9 - i * 0.12), style.w * (0.5 - i * 0.07), 0.55 - i * 0.09);
      return g;
    });
    const halo = this.glow(p.crit ? 0xff6a3d : style.glow, style.w * 2.2, style.w * 2.2, 0.65);
    this.air.addChild(...ghosts, halo, s);
    const shadow = contactShadow(this.pixi, this.tex, style.w * 0.7);
    this.shadows.addChild(shadow);
    const v: ShotView = { s, halo, ghosts, shadow, trail: [], style, angle: 0, x: p.x, y: p.y, target: p.target, crit: p.crit };
    this.shots.set(p.id, v);
    return v;
  }

  sync(s: TdState, t: number): void {
    const seen = new Set<number>();
    for (const p of s.projectiles) {
      seen.add(p.id);
      const v = this.shots.get(p.id) ?? this.add(p);
      const pose = shotPose({ ...p, arc: v.style.arc });
      v.angle = pose.angle;
      v.x = pose.x;
      v.y = pose.y;
      v.s.position.set(pose.x, pose.y);
      v.s.rotation = v.style.spin ? t * v.style.spin : pose.angle;
      v.halo.position.set(pose.x, pose.y);
      v.halo.alpha = 0.55 + 0.15 * Math.sin(t * 30 + p.id);
      const last = v.trail[0];
      if (!last || Math.hypot(last.x - pose.x, last.y - pose.y) > 5) {
        v.trail.unshift({ x: pose.x, y: pose.y });
        if (v.trail.length > v.ghosts.length + 1) v.trail.pop();
      }
      v.ghosts.forEach((g, i) => {
        const at = v.trail[i + 1];
        g.visible = !!at;
        if (!at) return;
        g.position.set(at.x, at.y);
        g.rotation = pose.angle;
      });
      v.shadow.position.set(p.x, p.y);
      v.shadow.alpha = Math.max(0.15, 0.6 - pose.z / 200);
      if (v.style.sparks && !this.reduced && (p.id + Math.floor(t * 60)) % 3 === 0) this.hooks.spark(v.style.sparks, pose.x, pose.y);
    }
    for (const [id, v] of this.shots) {
      if (seen.has(id)) continue;
      if (v.style.sticks) this.stick(v);
      v.s.destroy();
      v.halo.destroy();
      v.ghosts.forEach((g) => g.destroy());
      v.shadow.destroy();
      this.shots.delete(id);
    }
  }

  /** The arrow stays in its target (or the ground) for a moment, tilted the way it flew. */
  private stick(v: ShotView): void {
    const old = this.stuck.length > 24 ? this.stuck.shift() : undefined;
    if (old && !old.destroyed) old.destroy();
    const root = this.hooks.enemyRoot(v.target);
    const a = new this.pixi.Sprite(this.texOf('arrow-shot'));
    a.anchor.set(0.85, 0.5);
    const scale = (v.style.w * 0.8) / a.texture.width;
    a.scale.set(scale);
    a.rotation = v.angle;
    if (root) {
      a.position.set(((v.target * 37) % 13) - 6, -16 - ((v.target * 17) % 14));
      a.scale.set(scale / Math.max(0.3, root.scale.x), scale / Math.max(0.3, root.scale.y));
      root.addChild(a);
    } else {
      a.position.set(v.x, v.y + 14);
      this.air.addChild(a);
    }
    this.stuck.push(a);
    this.tweens.add({
      from: 0,
      to: 1,
      delay: 0.7,
      duration: 0.4,
      onUpdate: (k) => {
        if (!a.destroyed) a.alpha = 1 - k;
      },
      onComplete: () => {
        this.stuck = this.stuck.filter((x) => x !== a);
        if (!a.destroyed) a.destroy();
      },
    });
  }

  destroy(): void {
    for (const v of this.shots.values()) {
      v.s.destroy();
      v.halo.destroy();
      v.ghosts.forEach((g) => g.destroy());
      v.shadow.destroy();
    }
    this.shots.clear();
    this.stuck.forEach((a) => !a.destroyed && a.destroy());
  }
}
