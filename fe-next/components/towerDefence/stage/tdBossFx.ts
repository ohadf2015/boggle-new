import type { Container, Graphics, Sprite } from 'pixi.js';
import { Easing, type TweenManager } from '@/lib/gameEngine/Tween';
import { BOSS_ABILITY, isBoss } from '@/shared/td/config';
import { PADS } from '@/shared/td/map';
import type { BossKind, TdEvent, TdState } from '@/shared/td/types';
import { FX, type Fx } from './tdFx';
import type { Impacts } from './tdImpact';
import type { ProcTextures } from './tdTextures';

type Pixi = typeof import('pixi.js');
type AbilityEvent = Extract<TdEvent, { type: 'bossAbility' }>;

const AURA: Record<BossKind, number> = { king: 0xff4a6a, golem: 0xffa040, witch: 0x7fdcff, tunneler: 0xc79a6a };
/** seconds of warning before an ability lands */
const TELL = 1.6;

interface Hooks {
  shake: (intensity: number, seconds: number) => void;
  hitStop: (ms: number) => void;
}

/**
 * What the bosses do to the map: the golem's stomp cracks the ground and dazes towers, the witch's
 * nova crusts towers in ice, the tunneler tears the earth open, the king opens a summoning circle.
 * Every ability is telegraphed by a charging ring under the boss.
 */
export function createBossFx(pixi: Pixi, ground: Container, top: Container, fx: Fx, impacts: Impacts, tex: ProcTextures, tweens: TweenManager, reduced: boolean, hooks: Hooks) {
  const auras = new Map<number, { glow: Sprite; tell: Sprite }>();
  const decals: Graphics[] = [];
  /** why each pad is knocked out, so the overlay matches the cause */
  const dazed = new Map<number, 'stone' | 'ice'>();
  const marks = new pixi.Graphics() as Graphics;
  top.addChild(marks);

  const glowSprite = (color: number) => {
    const s = new pixi.Sprite(tex.glow);
    s.anchor.set(0.5);
    s.blendMode = 'add';
    s.tint = color;
    ground.addChild(s);
    return s;
  };

  function cracks(x: number, y: number, reach: number): void {
    const g = new pixi.Graphics() as Graphics;
    for (let i = 0; i < 9; i++) {
      let a = (i / 9) * Math.PI * 2 + Math.sin(i * 7.3) * 0.3;
      let px = x;
      let py = y;
      g.moveTo(px, py);
      const len = reach * (0.45 + 0.35 * Math.abs(Math.sin(i * 3.1)));
      for (let d = 0; d < len; d += 14) {
        a += Math.sin(d * 0.21 + i) * 0.35;
        px += Math.cos(a) * 14;
        py += Math.sin(a) * 14 * 0.5;
        g.lineTo(px, py);
      }
    }
    g.stroke({ width: 4, color: 0x2a1a0c, alpha: 0.8, cap: 'round', join: 'round' });
    g.ellipse(x, y, 26, 12).fill({ color: 0x2a1a0c, alpha: 0.5 });
    ground.addChild(g);
    decals.push(g);
    tweens.add({ from: 0, to: 1, delay: 6, duration: 3, onUpdate: (k) => (g.alpha = 1 - k), onComplete: () => g.destroy() });
  }

  function frostFloor(x: number, y: number, reach: number): void {
    const s = glowSprite(0xcff6ff);
    s.blendMode = 'normal';
    s.position.set(x, y);
    tweens.add({
      from: 0,
      to: 1,
      duration: 5,
      onUpdate: (k) => {
        const grow = Math.min(1, k * 6);
        s.width = reach * 2.1 * grow;
        s.height = reach * 1.05 * grow;
        s.alpha = 0.5 * (k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3);
      },
      onComplete: () => s.destroy(),
    });
  }

  function handle(e: AbilityEvent): void {
    switch (e.ability) {
      case 'stomp': {
        const reach = BOSS_ABILITY.golem.reach;
        for (let i = 0; i < 3; i++) tweens.add({ from: 0, to: 1, delay: i * 0.12, duration: 0.01, onUpdate: () => {}, onComplete: () => impacts.ring(e.x, e.y, 0xffc070, reach * (0.6 + i * 0.25), 0.55, 0.9 - i * 0.2, ground) });
        fx.burst(FX.debris, e.x, e.y - 8, 18);
        fx.burst(FX.dust, e.x, e.y, 24);
        fx.flash(e.x, e.y - 20, 0xffb060, 240);
        cracks(e.x, e.y, reach);
        for (const pad of e.pads) {
          dazed.set(pad, 'stone');
          fx.burst(FX.debris, PADS[pad]!.x, PADS[pad]!.y - 40, 8);
        }
        hooks.shake(10, 0.5);
        hooks.hitStop(80);
        break;
      }
      case 'frostNova': {
        const reach = BOSS_ABILITY.witch.reach;
        impacts.ring(e.x, e.y, 0xbff1ff, reach, 0.6, 1, ground);
        impacts.ring(e.x, e.y - 20, 0xffffff, reach * 0.6, 0.4, 0.8);
        fx.burst(FX.shards, e.x, e.y - 30, 24);
        fx.flash(e.x, e.y - 30, 0x9fe8ff, 300);
        frostFloor(e.x, e.y, reach);
        for (const pad of e.pads) {
          dazed.set(pad, 'ice');
          fx.burst(FX.shards, PADS[pad]!.x, PADS[pad]!.y - 40, 10);
        }
        hooks.shake(6, 0.35);
        break;
      }
      case 'tunnel':
        fx.burst(FX.debris, e.x, e.y - 6, 26);
        fx.burst(FX.dust, e.x, e.y, 30);
        impacts.ring(e.x, e.y, 0xd8b080, 120, 0.6, 0.9, ground);
        cracks(e.x, e.y, 110);
        hooks.shake(12, 0.6);
        hooks.hitStop(90);
        break;
      case 'summon':
        impacts.ring(e.x, e.y, 0xff4a8a, 90, 0.7, 1, ground);
        impacts.ring(e.x, e.y, 0xffd0e0, 50, 0.5, 0.8, ground);
        fx.burst(FX.arcane, e.x, e.y - 20, 20);
        fx.flash(e.x, e.y - 20, 0xff6b9a, 220);
        hooks.shake(5, 0.3);
        break;
      default:
        break;
    }
  }

  function render(s: TdState, t: number): void {
    const seen = new Set<number>();
    for (const e of s.enemies) {
      if (!isBoss(e.kind)) continue;
      seen.add(e.id);
      let a = auras.get(e.id);
      if (!a) {
        a = { glow: glowSprite(AURA[e.kind]), tell: glowSprite(0xffffff) };
        a.tell.texture = tex.ring;
        auras.set(e.id, a);
      }
      a.glow.position.set(e.x, e.y + 2);
      const breathe = reduced ? 1 : 1 + 0.08 * Math.sin(t * 4);
      a.glow.width = 150 * breathe;
      a.glow.height = 64 * breathe;
      a.glow.alpha = 0.45;
      const every = BOSS_ABILITY[e.kind].every;
      const charging = every > 0 && e.abilityIn < TELL && e.abilityIn > 0 && s.frozenFor <= 0;
      a.tell.visible = charging;
      if (charging) {
        const k = 1 - e.abilityIn / TELL;
        const reach = BOSS_ABILITY[e.kind].reach || 80;
        a.tell.tint = AURA[e.kind];
        a.tell.position.set(e.x, e.y);
        a.tell.width = reach * 2 * Easing.easeOutCubic(k);
        a.tell.height = reach * Easing.easeOutCubic(k);
        a.tell.alpha = 0.4 + 0.5 * Math.abs(Math.sin(t * (6 + k * 14)));
      }
      if (e.kind === 'tunneler' && e.route === 1 && !reduced && Math.floor(t * 30) % 4 === 0) fx.burst(FX.dust, e.x, e.y, 3);
    }
    for (const [id, a] of auras) {
      if (seen.has(id)) continue;
      a.glow.destroy();
      a.tell.destroy();
      auras.delete(id);
    }
    marks.clear();
    for (const pad of PADS) {
      const tower = s.towers[pad.id];
      if (!tower || tower.stunned <= 0) {
        dazed.delete(pad.id);
        continue;
      }
      const cause = dazed.get(pad.id) ?? 'stone';
      const y = pad.y - 70;
      if (cause === 'ice') {
        marks.poly([pad.x - 30, pad.y - 4, pad.x - 18, pad.y - 58, pad.x - 6, pad.y - 6]).fill({ color: 0xbff1ff, alpha: 0.75 });
        marks.poly([pad.x + 4, pad.y - 4, pad.x + 16, pad.y - 66, pad.x + 30, pad.y - 4]).fill({ color: 0x9fe8ff, alpha: 0.75 });
        marks.poly([pad.x - 10, pad.y, pad.x, pad.y - 44, pad.x + 10, pad.y]).fill({ color: 0xffffff, alpha: 0.6 });
      } else {
        for (let i = 0; i < 3; i++) {
          const a2 = t * 5 + (i * Math.PI * 2) / 3;
          const sx = pad.x + Math.cos(a2) * 18;
          const sy = y + Math.sin(a2) * 6;
          marks.star(sx, sy, 5, 6, 3).fill({ color: 0xffe135 }).stroke({ width: 1.5, color: 0x14102a });
        }
      }
    }
  }

  return {
    handle,
    render,
    destroy: () => {
      for (const a of auras.values()) {
        a.glow.destroy();
        a.tell.destroy();
      }
      auras.clear();
      decals.forEach((g) => !g.destroyed && g.destroy());
      marks.destroy();
    },
  };
}
