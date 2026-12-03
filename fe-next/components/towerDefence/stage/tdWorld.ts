import type { Container, Sprite } from 'pixi.js';
import { CASTLE, PADS, PATH, WORLD_H, WORLD_W } from '@/shared/td/map';
import { tdArt, type ProcTextures } from './tdTextures';

type Pixi = typeof import('pixi.js');

export const depthScale = (y: number) => 0.86 + 0.22 * (y / WORLD_H);

const PROPS: Array<[string, number, number, number]> = [
  ['oak', 528, 70, 78], ['pine', 578, 128, 54], ['pine', 28, 178, 52], ['bush', 34, 250, 44],
  ['pond', 70, 548, 128], ['reeds', 126, 520, 34], ['reeds', 22, 560, 30], ['oak', 58, 706, 84],
  ['rocks', 112, 776, 46], ['boulder', 560, 352, 62], ['pine', 586, 430, 46], ['bush', 214, 362, 40],
  ['rocks', 392, 522, 40], ['bush', 204, 524, 40], ['oak-2', 560, 650, 80], ['pine', 578, 756, 52],
  ['rocks', 206, 772, 40], ['oak-2', 186, 196, 64], ['bush', 372, 196, 34],
];

export interface World {
  ground: Container;
  shadows: Container;
  sorted: Container;
  air: Container;
  fx: Container;
  padHints: Sprite[];
  castle: Sprite;
  sway: Array<{ s: Sprite; phase: number }>;
  ambient: Array<{ s: Sprite; vx: number; vy: number; phase: number }>;
  clouds: Sprite[];
}

/** The road is drawn from far above the map so it leaves the forest instead of ending in a stub. */
function tracePath(g: import('pixi.js').Graphics, dy = 0) {
  g.moveTo(PATH[0]!.x, -600 + dy);
  for (const p of PATH.slice(1)) g.lineTo(p.x, p.y + dy);
  return g;
}

export function sprite(pixi: Pixi, name: string, width: number, ax = 0.5, ay = 1): Sprite {
  const s = new pixi.Sprite(pixi.Assets.get(tdArt(name)) ?? pixi.Texture.WHITE);
  s.anchor.set(ax, ay);
  s.scale.set(width / Math.max(1, s.texture.width));
  return s;
}

export function contactShadow(pixi: Pixi, tex: ProcTextures, w: number): Sprite {
  const s = new pixi.Sprite(tex.shadow);
  s.anchor.set(0.5);
  s.width = w;
  s.height = w * 0.42;
  return s;
}

export function buildWorld(pixi: Pixi, root: Container, tex: ProcTextures, reduced: boolean): World {
  const layer = (z: number, sortable = false) => {
    const c = new pixi.Container();
    c.zIndex = z;
    c.sortableChildren = sortable;
    root.addChild(c);
    return c;
  };
  root.sortableChildren = true;
  const ground = layer(0);
  const shadows = layer(1);
  const sorted = layer(2, true);
  const air = layer(3);
  const fx = layer(4);
  const top = layer(5);

  const drop = new pixi.Sprite(tex.shadow);
  drop.anchor.set(0.5);
  drop.position.set(WORLD_W / 2, WORLD_H / 2 + 14);
  drop.width = WORLD_W * 1.2;
  drop.height = WORLD_H * 1.14;
  drop.alpha = 0.9;
  ground.addChild(drop);
  const terrain = new pixi.Sprite(pixi.Assets.get(tdArt('terrain')) ?? pixi.Texture.WHITE);
  terrain.width = WORLD_W;
  terrain.height = WORLD_H;
  ground.addChild(terrain);

  ground.addChild(tracePath(new pixi.Graphics(), 4).stroke({ width: 66, color: 0x2a1f0c, alpha: 0.32, cap: 'round', join: 'round' }));
  ground.addChild(tracePath(new pixi.Graphics()).stroke({ width: 60, color: 0x7a5a30, alpha: 0.9, cap: 'round', join: 'round' }));
  const dirt = new pixi.TilingSprite({ texture: pixi.Assets.get(tdArt('road')) ?? pixi.Texture.WHITE, width: WORLD_W, height: WORLD_H + 620 });
  dirt.y = -620;
  dirt.tint = 0xe2c49a;
  const mask = tracePath(new pixi.Graphics()).stroke({ width: 52, color: 0xffffff, cap: 'round', join: 'round' });
  dirt.mask = mask;
  ground.addChild(dirt, mask);
  ground.addChild(tracePath(new pixi.Graphics(), -2).stroke({ width: 18, color: 0xfff0c8, alpha: 0.1, cap: 'round', join: 'round' }));
  const pebbles = new pixi.Graphics();
  PATH.forEach((p, i) => {
    if (i % 3) return;
    const off = ((i * 37) % 41) - 20;
    pebbles.ellipse(p.x + off * 0.6, p.y + ((i * 13) % 23) - 11, 2.4, 1.6).fill({ color: 0x5b4a33, alpha: 0.55 });
  });
  ground.addChild(pebbles);

  const sway: World['sway'] = [];
  PROPS.forEach(([name, x, y, w], i) => {
    if (name === 'pond') {
      const pond = sprite(pixi, 'pond', w, 0.5, 0.5);
      pond.position.set(x, y);
      ground.addChild(pond);
      const shimmer = new pixi.Sprite(tex.glow);
      shimmer.anchor.set(0.5);
      shimmer.blendMode = 'add';
      shimmer.alpha = 0.18;
      shimmer.width = w * 0.5;
      shimmer.height = w * 0.18;
      shimmer.position.set(x - 6, y - 6);
      ground.addChild(shimmer);
      sway.push({ s: shimmer, phase: i });
      return;
    }
    const sh = contactShadow(pixi, tex, w * 0.9);
    sh.position.set(x, y);
    shadows.addChild(sh);
    const s = sprite(pixi, name, w * depthScale(y));
    s.position.set(x, y + 4);
    s.zIndex = y;
    sorted.addChild(s);
    if (name !== 'rocks' && name !== 'boulder') sway.push({ s, phase: i * 1.7 });
  });

  const padHints: Sprite[] = [];
  for (const pad of PADS) {
    const sh = contactShadow(pixi, tex, 96);
    sh.position.set(pad.x + 4, pad.y + 10);
    shadows.addChild(sh);
    const base = sprite(pixi, 'pad', 84 * depthScale(pad.y), 0.5, 0.62);
    base.position.set(pad.x, pad.y);
    base.zIndex = pad.y - 0.5;
    sorted.addChild(base);
    const hint = new pixi.Sprite(tex.ring);
    hint.anchor.set(0.5);
    hint.width = 62;
    hint.height = 30;
    hint.tint = 0xfff3b0;
    hint.blendMode = 'add';
    hint.position.set(pad.x, pad.y - 8);
    hint.zIndex = pad.y - 0.4;
    sorted.addChild(hint);
    padHints.push(hint);
  }

  const castleShadow = contactShadow(pixi, tex, 170);
  castleShadow.position.set(CASTLE.x + 6, CASTLE.y + 8);
  shadows.addChild(castleShadow);
  const castle = sprite(pixi, 'castle', 150, 0.5, 0.86);
  castle.position.set(CASTLE.x, CASTLE.y + 30);
  castle.zIndex = CASTLE.y + 30;
  sorted.addChild(castle);

  const ambient: World['ambient'] = [];
  const clouds: Sprite[] = [];
  if (!reduced) {
    for (let i = 0; i < 14; i++) {
      const s = new pixi.Sprite(tex.glow);
      s.anchor.set(0.5);
      s.blendMode = 'add';
      s.tint = i % 3 ? 0xfff6c0 : 0xd8ffb0;
      s.scale.set(0.05 + (i % 4) * 0.012);
      s.position.set((i * 97) % WORLD_W, (i * 173) % WORLD_H);
      top.addChild(s);
      ambient.push({ s, vx: 4 + (i % 5) * 2, vy: -3 - (i % 3) * 2, phase: i });
    }
    for (let i = 0; i < 3; i++) {
      const c = new pixi.Sprite(tex.cloud);
      c.anchor.set(0.5);
      c.width = 360 + i * 80;
      c.height = 200 + i * 40;
      c.position.set(i * 260 - 100, 140 + i * 260);
      top.addChild(c);
      clouds.push(c);
    }
  }
  const vignette = new pixi.Sprite(tex.vignette);
  vignette.width = WORLD_W;
  vignette.height = WORLD_H;
  top.addChild(vignette);
  return { ground, shadows, sorted, air, fx, padHints, castle, sway, ambient, clouds };
}

export function animateWorld(w: World, t: number, dt: number, occupied: (pad: number) => boolean): void {
  for (const { s, phase } of w.sway) {
    if (s.blendMode === 'add') s.alpha = 0.12 + 0.1 * Math.sin(t * 1.3 + phase);
    else s.skew.x = Math.sin(t * 1.1 + phase) * 0.025;
  }
  for (const a of w.ambient) {
    a.s.x += a.vx * dt;
    a.s.y += a.vy * dt + Math.sin(t * 2 + a.phase) * 0.15;
    a.s.alpha = 0.35 + 0.35 * Math.sin(t * 2.4 + a.phase);
    if (a.s.y < -10) a.s.y = WORLD_H + 10;
    if (a.s.x > WORLD_W + 10) a.s.x = -10;
  }
  for (const c of w.clouds) {
    c.x += 9 * dt;
    if (c.x - c.width / 2 > WORLD_W) c.x = -c.width / 2;
  }
  w.padHints.forEach((h, i) => {
    h.visible = !occupied(i);
    h.alpha = 0.35 + 0.3 * Math.sin(t * 3 + i);
  });
}
