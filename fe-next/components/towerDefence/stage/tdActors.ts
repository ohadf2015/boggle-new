import type { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { Easing, type TweenManager } from '@/lib/gameEngine/Tween';
import { PADS } from '@/shared/td/map';
import { isBoss } from '@/shared/td/config';
import type { Enemy, EnemyKind, TdState, Tower } from '@/shared/td/types';
import { ENEMY_ART, TOWER_ART, WALK, type ProcTextures } from './tdTextures';
import { contactShadow, depthScale, type World } from './tdWorld';

type Pixi = typeof import('pixi.js');

/** widths include the dark outline baked into the art; FOOT is where the feet sit inside the padded frame */
const ENEMY_W: Record<EnemyKind, number> = { grunt: 58, runner: 56, swarm: 38, brute: 78, king: 124, golem: 118, witch: 92, tunneler: 100 };
const FOOT: Record<EnemyKind, number> = { grunt: 0.93, runner: 0.93, swarm: 0.89, brute: 0.94, king: 0.95, golem: 0.94, witch: 0.93, tunneler: 0.93 };
const STRIDE: Record<EnemyKind, number> = { grunt: 9, runner: 16, swarm: 11, brute: 6, king: 4, golem: 4, witch: 7, tunneler: 6 };
/** bob height, side sway and forward lean give each kind its own gait */
const GAIT: Record<EnemyKind, { bob: number; sway: number; lean: number; stomp: number }> = {
  grunt: { bob: 3, sway: 0.05, lean: 0, stomp: 0 },
  runner: { bob: 2, sway: 0.03, lean: 0.14, stomp: 0 },
  swarm: { bob: 6, sway: 0.1, lean: 0, stomp: 0 },
  brute: { bob: 1.5, sway: 0.11, lean: 0.03, stomp: 0.07 },
  king: { bob: 1, sway: 0.06, lean: 0, stomp: 0.1 },
  golem: { bob: 1, sway: 0.12, lean: 0.02, stomp: 0.12 },
  witch: { bob: 4, sway: 0.04, lean: 0.06, stomp: 0 },
  tunneler: { bob: 2, sway: 0.08, lean: 0.12, stomp: 0.05 },
};
const TOWER_W = [66, 74, 82];
export const TOWER_GLOW: Record<string, number> = { frost: 0x8fe6ff, mage: 0xd27bff };

export interface EnemyView {
  root: Container;
  body: Sprite;
  flash: Sprite;
  shadow: Sprite;
  bar: Sprite;
  barBack: Sprite;
  frames: Texture[];
  phase: number;
  lastX: number;
  facing: 1 | -1;
  base: number;
  squash: number;
  grow: number;
  barW: number;
}

export interface TowerView {
  root: Container;
  body: Sprite;
  glow: Sprite | null;
  shadow: Sprite;
  tier: number;
  branch: number | null;
  kind: string;
  base: number;
  pulse: number;
  /** recoil offset, decays back to rest */
  kick: { x: number; y: number };
  rank: number;
  pips: Graphics;
}

export class Actors {
  enemies = new Map<number, EnemyView>();
  towers = new Map<number, TowerView>();

  constructor(
    private pixi: Pixi,
    private world: World,
    private tex: ProcTextures,
    private tweens: TweenManager,
    private reduced: boolean,
    private colors: { bar: number; boss: number },
  ) {}

  private texOf(name: string): Texture {
    return this.pixi.Assets.get(name) ?? this.pixi.Texture.WHITE;
  }

  private addEnemy(e: Enemy): EnemyView {
    const { pixi } = this;
    const frames = WALK[e.kind].map((f) => this.texOf(ENEMY_ART(e.kind, f)));
    const root = new pixi.Container();
    const body = new pixi.Sprite(frames[0]);
    body.anchor.set(0.5, FOOT[e.kind]);
    const base = ENEMY_W[e.kind] / frames[0].width;
    body.scale.set(base);
    const flash = new pixi.Sprite(frames[0]);
    flash.anchor.set(0.5, FOOT[e.kind]);
    flash.blendMode = 'add';
    flash.alpha = 0;
    const barBack = new pixi.Sprite(pixi.Texture.WHITE);
    barBack.tint = 0x1a1033;
    const bar = new pixi.Sprite(pixi.Texture.WHITE);
    bar.tint = isBoss(e.kind) ? this.colors.boss : this.colors.bar;
    const barW = Math.max(22, ENEMY_W[e.kind] * 0.75);
    const barY = -frames[0].height * base - 8;
    barBack.position.set(-barW / 2 - 1, barY - 1);
    barBack.width = barW + 2;
    barBack.height = 6;
    bar.position.set(-barW / 2, barY);
    bar.width = barW;
    bar.height = 4;
    barBack.visible = bar.visible = false;
    root.addChild(body, flash, barBack, bar);
    const shadow = contactShadow(pixi, this.tex, ENEMY_W[e.kind] * 0.9);
    this.world.shadows.addChild(shadow);
    this.world.sorted.addChild(root);
    const v: EnemyView = { root, body, flash, shadow, bar, barBack, frames, phase: e.id * 2.39, lastX: e.x, facing: 1, base, squash: 0, grow: 0.2, barW };
    this.tweens.add({ from: 0.2, to: 1, duration: 0.35, easing: Easing.easeOutBack, onUpdate: (g) => (v.grow = g) });
    this.enemies.set(e.id, v);
    return v;
  }

  hitEnemy(id: number, big: boolean): void {
    const v = this.enemies.get(id);
    if (!v) return;
    v.flash.alpha = 1;
    v.squash = big ? 0.24 : 0.14;
  }

  /** Body and flash always share one pose. */
  private pose(v: EnemyView, sx: number, sy: number, rotation: number, y: number): void {
    for (const sp of [v.body, v.flash]) {
      sp.scale.set(sx, sy);
      sp.rotation = rotation;
      sp.y = y;
    }
  }

  syncEnemies(s: TdState, dt: number, t: number, frozen: boolean): void {
    const seen = new Set<number>();
    for (const e of s.enemies) {
      seen.add(e.id);
      const v = this.enemies.get(e.id) ?? this.addEnemy(e);
      const k = depthScale(e.y);
      const moving = !frozen && !e.blocked;
      if (e.x < v.lastX - 0.05) v.facing = -1;
      else if (e.x > v.lastX + 0.05) v.facing = 1;
      v.lastX = e.x;
      if (moving) v.phase += dt * STRIDE[e.kind] * (1 - e.slow);
      const step = Math.sin(v.phase);
      const gait = GAIT[e.kind];
      const bob = this.reduced ? 0 : Math.abs(step) * gait.bob;
      const cycle = (v.phase / (Math.PI * 2)) % 1;
      v.body.texture = v.frames[Math.floor(cycle * v.frames.length) % v.frames.length]!;
      v.flash.texture = v.body.texture;
      v.squash = Math.max(0, v.squash - dt * 1.6);
      const footfall = Math.max(0, Math.cos(v.phase * 2)) ** 4;
      const breathe = this.reduced ? 0 : Math.cos(v.phase * 2) * 0.05 + footfall * gait.stomp;
      const sx = v.base * (1 + breathe * 0.6 + v.squash) * v.facing;
      const sy = v.base * (1 - breathe + 0.02 - v.squash);
      v.flash.alpha = Math.max(0, v.flash.alpha - dt * 6);
      this.pose(v, sx, sy, this.reduced ? 0 : step * gait.sway - gait.lean * v.facing + (e.blocked ? Math.sin(t * 18) * 0.12 : 0), -bob);
      v.root.position.set(e.x, e.y);
      v.root.zIndex = e.y;
      v.root.scale.set(k * v.grow * (e.elite ? 1.15 : 1));
      v.shadow.position.set(e.x, e.y + 1);
      v.shadow.scale.set((ENEMY_W[e.kind] * 0.9 * k * (1 - bob * 0.03)) / 128, (ENEMY_W[e.kind] * 0.38 * k) / 128);
      v.body.tint = frozen || e.stunFor > 0 ? 0x8fd0ff : e.ward !== null ? 0xd8b4ff : e.slow > 0 ? 0xbfe6ff : e.burnFor > 0 ? 0xffc09a : 0xffffff;
      const hurt = e.hp < e.maxHp;
      v.bar.visible = v.barBack.visible = hurt;
      if (hurt) v.bar.width = (Math.max(0, e.hp) / e.maxHp) * v.barW;
    }
    for (const [id, v] of this.enemies) {
      if (seen.has(id)) continue;
      this.enemies.delete(id);
      v.shadow.destroy();
      this.dieAnimation(v);
    }
  }

  private dieAnimation(v: EnemyView): void {
    const { root } = v;
    v.bar.visible = v.barBack.visible = false;
    const sx = v.body.scale.x;
    const sy = v.body.scale.y;
    this.tweens.add({
      from: 0,
      to: 1,
      duration: this.reduced ? 0.05 : 0.28,
      onUpdate: (k) => {
        v.flash.alpha = 1 - k;
        this.pose(v, sx * (1 + k * 0.5), sy * (1 - k), v.body.rotation, v.body.y);
        root.alpha = 1 - k * k;
      },
      onComplete: () => root.destroy({ children: true }),
    });
  }

  /** Sized by area, not width, so slim spires and squat forts read as the same weight. */
  private towerScale(tier: number, y: number, tex: Texture) {
    return (TOWER_W[tier - 1]! * 1.2 * depthScale(y)) / Math.sqrt(Math.max(1, tex.width * tex.height));
  }

  syncTowers(s: TdState, onBuilt: (pad: number, upgraded: boolean) => void): void {
    for (const pad of PADS) {
      const t = s.towers[pad.id];
      const v = this.towers.get(pad.id);
      if (!t && v) {
        this.towers.delete(pad.id);
        this.sellAnimation(v);
      } else if (t && (!v || v.tier !== t.tier || v.kind !== t.kind || v.branch !== t.branch)) {
        if (v) v.root.destroy({ children: true });
        if (v) v.shadow.destroy();
        this.towers.set(pad.id, this.addTower(t, !!v));
        onBuilt(pad.id, !!v);
      }
      const view = this.towers.get(pad.id);
      if (t && view && view.rank !== t.rank) this.drawRank(view, t.rank);
      if (t && view && !view.body.destroyed) view.body.tint = t.stunned > 0 ? 0x8a96ad : 0xffffff;
    }
  }

  /** Honed ranks as a row of gold diamonds on the tower's base. */
  private drawRank(v: TowerView, rank: number): void {
    v.rank = rank;
    v.pips.clear();
    const gap = 15;
    const x0 = -((rank - 1) * gap) / 2;
    for (let i = 0; i < rank; i++) {
      const x = x0 + i * gap;
      v.pips.poly([x, -8, x + 6, 0, x, 8, x - 6, 0]).fill({ color: 0xffd23f }).stroke({ width: 2.5, color: 0x14102a });
    }
  }

  private addTower(t: Tower, upgraded: boolean): TowerView {
    const { pixi } = this;
    const pad = PADS[t.pad]!;
    const root = new pixi.Container();
    root.position.set(pad.x, pad.y - 9);
    root.zIndex = pad.y;
    const body = new pixi.Sprite(this.texOf(TOWER_ART(t.kind, t.tier, t.branch)));
    body.anchor.set(0.5, 0.95);
    const base = this.towerScale(t.tier, pad.y, body.texture);
    body.scale.set(base);
    root.addChild(body);
    let glow: Sprite | null = null;
    if (TOWER_GLOW[t.kind]) {
      glow = new pixi.Sprite(this.tex.glow);
      glow.anchor.set(0.5);
      glow.blendMode = 'add';
      glow.tint = TOWER_GLOW[t.kind]!;
      glow.scale.set(0.42 + t.tier * 0.06);
      glow.y = -body.texture.height * base * 0.78;
      root.addChild(glow);
    }
    const shadow = contactShadow(pixi, this.tex, 70);
    shadow.position.set(pad.x + 6, pad.y + 2);
    shadow.alpha = 0.7;
    this.world.shadows.addChild(shadow);
    this.world.sorted.addChild(root);
    const pips = new pixi.Graphics();
    pips.y = 16;
    root.addChild(pips);
    const v: TowerView = { root, body, glow, shadow, tier: t.tier, branch: t.branch, kind: t.kind, base, pulse: 0, kick: { x: 0, y: 0 }, rank: -1, pips };
    this.drawRank(v, t.rank);
    if (!this.reduced) {
      this.tweens.add({
        from: 0,
        to: 1,
        duration: upgraded ? 0.45 : 0.6,
        easing: Easing.easeOutElastic,
        onUpdate: (k) => !body.destroyed && body.scale.set(base * (1.35 - 0.35 * k), base * (0.25 + 0.75 * k)),
      });
    }
    return v;
  }

  private sellAnimation(v: TowerView): void {
    v.shadow.destroy();
    const b = v.body.scale.x;
    this.tweens.add({
      from: 0,
      to: 1,
      duration: this.reduced ? 0.05 : 0.3,
      easing: Easing.easeInQuad,
      onUpdate: (k) => {
        if (v.body.destroyed) return;
        v.body.scale.set(b * (1 + 0.3 * k), b * (1 - k));
        v.root.alpha = 1 - k;
      },
      onComplete: () => v.root.destroy({ children: true }),
    });
  }

  /** Where a tower's shot leaves from, in world units. */
  muzzle(pad: number): { x: number; y: number } {
    const v = this.towers.get(pad);
    const p = PADS[pad]!;
    return v && !v.body.destroyed ? { x: p.x, y: p.y - 9 - v.body.texture.height * v.base * 0.82 } : { x: p.x, y: p.y - 60 };
  }

  enemyRoot(id: number): Container | null {
    const v = this.enemies.get(id);
    return v && !v.root.destroyed ? v.root : null;
  }

  /** Anticipation squash, release stretch, settle, and a kick back away from the target. */
  fire(pad: number, aim: number, heavy: boolean): void {
    const v = this.towers.get(pad);
    if (!v || this.reduced) return;
    v.pulse = 1;
    v.kick.x = -Math.cos(aim) * (heavy ? 5 : 2);
    v.kick.y = -Math.sin(aim) * (heavy ? 3 : 1.2);
    const b = v.base;
    this.tweens.add({
      from: 0,
      to: 1,
      duration: 0.26,
      easing: Easing.linear,
      onUpdate: (k) => {
        if (v.body.destroyed) return;
        const squash = k < 0.3 ? -Math.sin((k / 0.3) * Math.PI * 0.5) * 0.1 : Math.sin(((k - 0.3) / 0.7) * Math.PI) * 0.08 * (1 - k);
        v.body.scale.set(b * (1 - squash * 0.7), b * (1 + squash));
      },
    });
  }

  /** Idle life: every tower breathes; cannons puff a wisp of smoke now and then. */
  animateTowers(t: number, dt: number, wisp: (x: number, y: number) => void): void {
    for (const v of this.towers.values()) {
      v.pulse = Math.max(0, v.pulse - dt * 4);
      if (v.glow) v.glow.alpha = 0.45 + 0.25 * Math.sin(t * 3 + v.root.x) + v.pulse * 0.6;
      if (this.reduced) continue;
      const b = Math.sin(t * 2.2 + v.root.x * 0.05) * 0.015;
      v.root.scale.set(1 - b * 0.5, 1 + b);
      const decay = Math.max(0, 1 - dt * 10);
      v.kick.x *= decay;
      v.kick.y *= decay;
      v.body.position.set(v.kick.x, v.kick.y);
      if (v.kind === 'cannon' && Math.sin(t * 0.9 + v.root.y) > 0.995) wisp(v.root.x + 6, v.root.y - v.body.height * 0.85);
    }
  }
}
