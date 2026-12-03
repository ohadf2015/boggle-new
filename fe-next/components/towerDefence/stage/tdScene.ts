import type { Container, Graphics, Sprite } from 'pixi.js';
import { ParticlePool } from '@/lib/gameEngine/ParticleSystem';
import { TweenManager } from '@/lib/gameEngine/Tween';
import { strikeTarget } from '@/shared/td/runes';
import { METEOR, isBoss } from '@/shared/td/config';
import { towerStats } from '@/shared/td/stats';
import { PADS, WORLD_H, WORLD_W } from '@/shared/td/map';
import type { TdEvent, TdState } from '@/shared/td/types';
import type { TipTarget } from '../tdTips';
import { Actors, TOWER_GLOW } from './tdActors';
import { FX, Fx } from './tdFx';
import { makeProcTextures } from './tdTextures';
import { neoColor } from '@/components/holidays/arcade/kit/neoColor';
import { animateWorld, buildWorld } from './tdWorld';
import { createOverlay } from './tdOverlay';
import { createBossFx } from './tdBossFx';
import { createImpacts } from './tdImpact';
import { createMoments } from './tdMoments';
import { ShotLayer } from './tdShots';

type Pixi = typeof import('pixi.js');

export interface SceneHooks {
  shake: (intensity: number, seconds: number) => void;
  hitStop: (ms: number) => void;
  coinTarget: () => { x: number; y: number };
  onCoin: () => void;
}

const TRAIL = { fire: FX.ember, arcane: FX.arcaneTrail, ice: FX.frostTrail } as const;

/** `coinLayer` sits outside the map clip so coins can fly up to the gold counter. */
export function createTdScene(pixi: Pixi, root: Container, coinLayer: Container, reduced: boolean, hooks: SceneHooks) {
  const tex = makeProcTextures(pixi);
  const neo = {
    lime: neoColor('neo-lime', 0xbfff00),
    pink: neoColor('neo-pink', 0xff1493),
    cyan: neoColor('neo-cyan', 0x00ffff),
    yellow: neoColor('neo-yellow', 0xffe135),
    red: neoColor('neo-red', 0xff3366),
  };
  const world = buildWorld(pixi, root, tex, reduced);
  const tweens = new TweenManager();
  /** real-time tweens for the big moments, so they play on while the game is slowed or over */
  const realTweens = new TweenManager();
  const particles = new ParticlePool(world.fx);
  const fx = new Fx(pixi, world.fx, world.ground, coinLayer, tex, tweens, particles, reduced);
  const overlay = createOverlay(pixi, world.ground, world.sorted, world.air, tex, reduced);
  const actors = new Actors(pixi, world, tex, tweens, reduced, { bar: neo.lime, boss: neo.pink });
  const impacts = createImpacts(pixi, world.fx, world.ground, fx, tex, tweens, reduced, { ...hooks, muzzle: (pad) => actors.muzzle(pad) });
  const bossFx = createBossFx(pixi, world.ground, world.air, fx, impacts, tex, tweens, reduced, hooks);
  const realFx = new Fx(pixi, world.fx, world.ground, coinLayer, tex, realTweens, particles, reduced);
  const moments = createMoments(pixi, world, realFx, createImpacts(pixi, world.fx, world.ground, realFx, tex, realTweens, reduced, { ...hooks, muzzle: (pad) => actors.muzzle(pad) }), tex, realTweens, reduced, hooks);
  const shots = new ShotLayer(pixi, world.air, world.shadows, tex, tweens, reduced, {
    spark: (kind, x, y) => fx.burst(TRAIL[kind], x, y, 1),
    enemyRoot: (id) => actors.enemyRoot(id),
  });
  let breached = false;
  const pointer = new pixi.Graphics() as Graphics;
  world.fx.addChild(pointer);
  let hint: TipTarget | null = null;

  /** The mini tutorial's finger: a bouncing arrow and a pulsing ring on the real pad or enemy. */
  const drawHint = (s: TdState) => {
    pointer.clear();
    if (!hint || 'ui' in hint) return;
    const target = 'pad' in hint ? PADS[hint.pad] : s.enemies.find((e) => e.id === (hint as { enemy: number }).enemy);
    if (!target) return;
    const lift = 'pad' in hint ? 70 : 100;
    const bob = reduced ? 0 : Math.abs(Math.sin(t * 5)) * 10;
    const r = 40 + (reduced ? 0 : Math.sin(t * 6) * 4);
    pointer.ellipse(target.x, target.y - 4, r, r * 0.5).stroke({ width: 4, color: neo.yellow, alpha: 0.95 });
    const y = target.y - lift - bob;
    pointer.poly([target.x - 14, y - 22, target.x + 14, y - 22, target.x + 14, y - 6, target.x + 24, y - 6, target.x, y + 14, target.x - 24, y - 6, target.x - 14, y - 6])
      .fill({ color: neo.yellow })
      .stroke({ width: 3, color: 0x14102a });
  };

  const frost = new pixi.Sprite(pixi.Texture.WHITE);
  frost.width = WORLD_W;
  frost.height = WORLD_H;
  frost.tint = neo.cyan;
  frost.alpha = 0;
  frost.blendMode = 'add';
  world.fx.addChild(frost);

  const select = new pixi.Graphics() as Graphics;
  select.zIndex = -1;
  world.shadows.addChild(select);
  let selected: number | null = null;
  let knights: Sprite | null = null;
  let t = 0;
  let clashIn = 0;

  const setSelected = (pad: number | null, state: TdState) => {
    selected = pad;
    select.clear();
    if (pad === null) return;
    const p = PADS[pad]!;
    const tower = state.towers[pad];
    const range = tower ? towerStats(state, tower).range : 0;
    if (range) select.ellipse(p.x, p.y, range, range).fill({ color: 0xffffff, alpha: 0.08 }).stroke({ width: 2, color: 0xffffff, alpha: 0.55 });
    select.ellipse(p.x, p.y - 4, 44, 24).stroke({ width: 3, color: neo.yellow, alpha: 0.95 });
  };

  const coins = (x: number, y: number, n: number) => {
    const target = hooks.coinTarget();
    for (let i = 0; i < n; i++) fx.coin(x + i * 4, y - 10, target, hooks.onCoin, i * 0.06);
  };

  function handle(events: TdEvent[], s: TdState): void {
    for (const e of events) {
      switch (e.type) {
        case 'fire':
          actors.fire(e.pad, s.towers[e.pad]?.aim ?? Math.PI / 2, e.tower === 'cannon');
          impacts.muzzle(e, s);
          break;
        case 'hit':
          impacts.hit(e);
          break;
        case 'damage': {
          actors.hitEnemy(e.enemy, e.amount >= 40);
          const enemy = s.enemies.find((m) => m.id === e.enemy);
          const big = e.amount >= 60;
          if (e.amount >= 25 || (e.blocked && enemy?.kind !== 'swarm')) fx.number(e.x, e.y - (enemy && isBoss(enemy.kind) ? 90 : 46), `${e.amount}`, e.blocked ? 0xb8c0d8 : big ? neo.yellow : 0xffffff, big);
          if (enemy && isBoss(enemy.kind)) hooks.shake(1.5, 0.08);
          break;
        }
        case 'kill':
          fx.burst(FX.poof, e.x, e.y - 14, e.kind === 'swarm' ? 12 : 24);
          fx.burst(FX.sparkle, e.x, e.y - 18, 8);
          fx.flash(e.x, e.y - 14, 0xffffff, isBoss(e.kind) ? 260 : e.kind === 'swarm' ? 70 : 110);
          fx.flash(e.x, e.y - 2, 0xfff3b0, isBoss(e.kind) ? 240 : 90, true);
          coins(e.x, e.y, isBoss(e.kind) ? 8 : e.kind === 'brute' ? 3 : 1);
          if (e.kind === 'brute') hooks.hitStop(50);
          if (isBoss(e.kind)) {
            hooks.hitStop(160);
            hooks.shake(14, 0.6);
            fx.burst(FX.fire, e.x, e.y - 30);
          }
          break;
        case 'leak':
          hooks.shake(isBoss(e.kind) ? 0 : 6, 0.3);
          fx.flash(300, 720, neo.red, 260);
          fx.burst(FX.clash, 300, 700, 10);
          break;
        case 'boss':
          hooks.shake(10, 0.8);
          break;
        case 'meterFull':
          break;
        case 'meteorFalling':
          fx.meteor(e.x, e.y, e.seconds, world.air);
          break;
        case 'meteor':
          hooks.shake(16, 0.55);
          hooks.hitStop(120);
          fx.flash(e.x, e.y, 0xffc46b, METEOR.radius * 4);
          fx.flash(e.x, e.y, 0xff8a3d, METEOR.radius * 3, true);
          fx.burst(FX.fire, e.x, e.y - 10);
          fx.burst(FX.smoke, e.x, e.y - 10, 14);
          fx.scorch(e.x, e.y, METEOR.radius * 2);
          break;
        case 'knights':
          knights?.destroy();
          knights = fx.knights(e.x, e.y, world.sorted);
          fx.burst(FX.dust, e.x, e.y, 14);
          fx.flash(e.x, e.y - 20, 0x9fd0ff, 120);
          break;
        case 'knightsFall':
          fx.burst(FX.poof, e.x, e.y - 20, 18);
          knights?.destroy();
          knights = null;
          break;
        case 'chain':
          overlay.bolt(e.points);
          break;
        case 'wardBreak':
          fx.burst(FX.sparkle, e.x, e.y - 20, 10);
          fx.flash(e.x, e.y - 16, 0xd8b4ff, 90);
          impacts.ring(e.x, e.y - 8, 0xd8b4ff, 34, 0.3);
          break;
        case 'wardResist':
          if (Math.random() < 0.25) fx.burst(FX.clash, e.x, e.y - 18, 3);
          break;
        case 'runeStrike':
          moments.success(e, events.filter((x) => x.type === 'wardBreak').map((x) => x as { x: number; y: number }));
          break;
        case 'strikeMiss': {
          const target = strikeTarget(s);
          moments.fail(target ?? { x: 300, y: 400 });
          break;
        }
        case 'hone': {
          const p = PADS[e.pad]!;
          fx.burst(FX.sparkle, p.x, p.y - 50, 14);
          fx.flash(p.x, p.y - 40, 0xffd34d, 160);
          impacts.ring(p.x, p.y, 0xffd34d, 60, 0.45);
          break;
        }
        case 'bossAbility':
          bossFx.handle(e);
          break;
        case 'breach':
          breached = true;
          break;
        case 'lost':
          moments.defeat(breached);
          break;
        case 'won':
          moments.victory();
          break;
        case 'squadUp':
          fx.burst(FX.dust, e.x, e.y, 10);
          break;
        case 'squadFall':
          fx.burst(FX.poof, e.x, e.y - 10, 12);
          break;
        case 'freeze':
          fx.flash(WORLD_W / 2, WORLD_H / 2, 0xbff1ff, 900);
          for (const m of s.enemies) fx.burst(FX.ice, m.x, m.y - 14, 6);
          break;
        case 'goldDrop': {
          const target = hooks.coinTarget();
          for (let i = 0; i < 12; i++) fx.coin(WORLD_W / 2 + ((i * 47) % 160) - 80, WORLD_H / 2 + ((i * 31) % 80) - 40, target, hooks.onCoin, i * 0.05);
          break;
        }
        default:
          break;
      }
    }
  }

  /** `dt` is game time (slowed, paused); `realDt` keeps the big moments moving. */
  function render(s: TdState, dt: number, realDt: number): void {
    t += dt;
    tweens.update(dt);
    realTweens.update(realDt);
    particles.update(dt);
    const frozen = s.frozenFor > 0;
    actors.syncTowers(s, (pad, upgraded) => {
      const p = PADS[pad]!;
      fx.burst(upgraded ? FX.sparkle : FX.dust, p.x, p.y - (upgraded ? 40 : 0), upgraded ? 14 : 16);
      fx.flash(p.x, p.y - 30, upgraded ? 0xfff27a : 0xffffff, upgraded ? 140 : 90);
      if (selected === pad) setSelected(pad, s);
    });
    actors.syncEnemies(s, dt, t, frozen);
    shots.sync(s, t);
    bossFx.render(s, t);
    actors.animateTowers(t, dt, (x, y) => fx.burst(FX.smoke, x, y, 2));
    animateWorld(world, t, dt, (pad) => !!s.towers[pad]);
    overlay.render(s, dt, t);
    drawHint(s);
    frost.alpha += ((frozen ? 0.16 : 0) - frost.alpha) * Math.min(1, dt * 6);
    if (knights && s.knights) {
      clashIn -= dt;
      const busy = s.enemies.some((e) => e.blocked);
      knights.rotation = busy && !reduced ? Math.sin(t * 20) * 0.05 : 0;
      if (busy && clashIn <= 0) {
        clashIn = 0.22;
        fx.burst(FX.clash, s.knights.x - 6, s.knights.y - 26, 5);
      }
    }
  }

  function padAt(x: number, y: number): number | null {
    let best: number | null = null;
    let bestD = 48 * 48;
    for (const p of PADS) {
      const d = (p.x - x) ** 2 + ((p.y - 20 - y) * 1.1) ** 2;
      if (d < bestD) {
        bestD = d;
        best = p.id;
      }
    }
    return best;
  }

  return {
    handle,
    render,
    padAt,
    setSelected,
    setHint: (target: TipTarget | null) => {
      hint = target;
    },
    destroy: () => {
      tweens.cancelAll();
      realTweens.cancelAll();
      overlay.destroy();
      shots.destroy();
      impacts.destroy();
      bossFx.destroy();
      moments.destroy();
      particles.clear();
      fx.destroy();
      for (const t2 of Object.values(tex)) t2.destroy(true);
    },
  };
}

export type TdScene = ReturnType<typeof createTdScene>;
