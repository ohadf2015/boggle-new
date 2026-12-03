import type { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { SQUAD_RESPAWN } from '@/shared/td/config';
import { NEIGHBOURS, PADS, SHORTCUT_PATH, TUNNEL_START, pointAt } from '@/shared/td/map';
import { comboOf } from '@/shared/td/stats';
import type { ComboId, TdState } from '@/shared/td/types';
import { SOLDIER_FRAMES, tdArt, type ProcTextures } from './tdTextures';

type Pixi = typeof import('pixi.js');

export const COMBO_COLOR: Record<ComboId, number> = {
  iceArrows: 0x9fe8ff, runedArrows: 0xd27bff, spotter: 0xffd27a, shatter: 0x6fd6ff,
  firestorm: 0xff7a2a, storm: 0x9fb8ff, drill: 0xbfff00, rally: 0xffe135,
};
const DOTS = 2;

/**
 * Map marks for the newer mechanics: the dug tunnel, barracks soldiers, glowing combo links
 * between neighbouring towers and chain-lightning bolts.
 */
export function createOverlay(pixi: Pixi, ground: Container, sorted: Container, top: Container, tex: ProcTextures, reduced: boolean) {
  const tunnel = new pixi.Graphics() as Graphics;
  tunnel.visible = false;
  ground.addChild(tunnel);
  const links = new pixi.Graphics() as Graphics;
  links.blendMode = 'add';
  ground.addChild(links);
  const marks = new pixi.Graphics() as Graphics;
  top.addChild(marks);
  const bolts: Array<{ g: Graphics; life: number }> = [];
  const dots: Sprite[] = [];
  const soldiers: Sprite[] = [];
  const frames: Texture[] = SOLDIER_FRAMES.map((f) => pixi.Assets.get(tdArt(f)) ?? pixi.Texture.WHITE);

  const drawTunnel = () => {
    const start = pointAt(TUNNEL_START);
    const pts = SHORTCUT_PATH.filter((p) => p.y >= start.y - 2 && p.y <= 450 && Math.abs(p.x - 450) < 40);
    tunnel.clear();
    for (const [width, color, alpha] of [[64, 0x5a3c1c, 0.9], [50, 0x2a1a0c, 0.95], [30, 0x120a04, 0.9]] as const) {
      tunnel.moveTo(start.x, start.y);
      for (const p of pts) tunnel.lineTo(p.x, p.y);
      tunnel.stroke({ width, color, alpha, cap: 'round', join: 'round' });
    }
    pts.forEach((p, i) => {
      if (i % 4) return;
      tunnel.ellipse(p.x + ((i * 17) % 30) - 15 + 30, p.y, 10, 6).fill({ color: 0x8a6a44 });
      tunnel.ellipse(p.x - ((i * 13) % 30) + 15 - 30, p.y + 4, 8, 5).fill({ color: 0x7a5a32 });
    });
    tunnel.visible = true;
  };

  function bolt(points: Array<{ x: number; y: number }>): void {
    const g = new pixi.Graphics() as Graphics;
    for (const [width, color] of [[7, 0x9f6bff], [3, 0xffffff]] as const) {
      g.moveTo(points[0]!.x, points[0]!.y - 20);
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1]!;
        const b = points[i]!;
        for (let k = 1; k <= 4; k++) {
          const jitter = k < 4 ? (Math.sin((a.x + b.y) * k * 1.7) * 9) : 0;
          g.lineTo(a.x + ((b.x - a.x) * k) / 4 + jitter, a.y - 20 + ((b.y - a.y) * k) / 4 - jitter * 0.5);
        }
      }
      g.stroke({ width, color, alpha: 0.95, join: 'round' });
    }
    g.blendMode = 'add';
    top.addChild(g);
    bolts.push({ g, life: 0.28 });
  }

  const sprite = (pool: Sprite[], i: number, make: () => Sprite) => {
    while (pool.length <= i) pool.push(make());
    const s = pool[i]!;
    s.visible = true;
    return s;
  };

  function render(s: TdState, dt: number, t: number): void {
    if (s.shortcut && !tunnel.visible) drawTunnel();
    if (!s.shortcut && tunnel.visible) tunnel.visible = false;
    links.clear();
    marks.clear();
    let d = 0;
    for (const pad of PADS) {
      const a = s.towers[pad.id];
      if (!a) continue;
      for (const n of NEIGHBOURS[pad.id]!) {
        const other = s.towers[n];
        if (n < pad.id || !other) continue;
        const b = PADS[n]!;
        const color = COMBO_COLOR[comboOf(a.kind, other.kind)];
        const pulse = reduced ? 0.5 : 0.4 + 0.2 * Math.sin(t * 3 + pad.id);
        links.moveTo(pad.x, pad.y + 2).lineTo(b.x, b.y + 2).stroke({ width: 7, color, alpha: pulse * 0.45, cap: 'round' });
        links.moveTo(pad.x, pad.y + 2).lineTo(b.x, b.y + 2).stroke({ width: 2.5, color: 0xffffff, alpha: pulse, cap: 'round' });
        if (reduced) continue;
        for (let i = 0; i < DOTS; i++) {
          const dot = sprite(dots, d++, () => {
            const g = new pixi.Sprite(tex.glow);
            g.anchor.set(0.5);
            g.blendMode = 'add';
            g.width = g.height = 18;
            ground.addChild(g);
            return g;
          });
          const k = (t * 0.5 + i / DOTS + pad.id * 0.13) % 1;
          dot.tint = color;
          dot.position.set(pad.x + (b.x - pad.x) * k, pad.y + 2 + (b.y - pad.y) * k);
          dot.alpha = Math.sin(Math.PI * k);
        }
      }
    }
    for (let i = d; i < dots.length; i++) dots[i]!.visible = false;

    let n = 0;
    for (const q of s.squads) {
      const down = q.respawn > 0;
      const fighting = s.enemies.some((e) => e.blocked && Math.abs(e.x - q.x) < 40 && Math.abs(e.y - q.y) < 40);
      for (let i = 0; i < (down ? 0 : q.count); i++) {
        const sol = sprite(soldiers, n++, () => {
          const sp = new pixi.Sprite(frames[0]);
          sp.anchor.set(0.5, 0.94);
          sorted.addChild(sp);
          return sp;
        });
        const spread = (i - (q.count - 1) / 2) * 16;
        const phase = t * (fighting ? 14 : 3) + i * 1.9;
        sol.texture = frames[Math.floor(phase) % frames.length]!;
        const base = 30 / Math.max(1, sol.texture.width);
        const lunge = fighting && !reduced ? Math.max(0, Math.sin(phase * 1.3)) * 4 : 0;
        sol.scale.set(base * (i % 2 ? -1 : 1), base);
        sol.position.set(q.x + spread + (i % 2 ? -lunge : lunge), q.y + (i % 2) * 6 - 2);
        sol.zIndex = sol.y;
        sol.rotation = fighting && !reduced ? Math.sin(phase) * 0.12 : 0;
      }
      if (!down) {
        marks.rect(q.x - 18, q.y - 40, 36, 5).fill({ color: 0x1a1033 });
        marks.rect(q.x - 17, q.y - 39, (34 * Math.max(0, q.hp)) / q.maxHp, 3).fill({ color: 0x7fd1ff });
      } else {
        marks.circle(q.x, q.y - 10, 9).stroke({ width: 3, color: 0xffffff, alpha: 0.5 });
        marks.moveTo(q.x, q.y - 10).arc(q.x, q.y - 10, 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - q.respawn / SQUAD_RESPAWN)).stroke({ width: 3, color: 0x7fd1ff });
      }
    }
    for (let i = n; i < soldiers.length; i++) soldiers[i]!.visible = false;

    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i]!;
      b.life -= dt;
      b.g.alpha = Math.max(0, b.life / 0.28);
      if (b.life <= 0) {
        b.g.destroy();
        bolts.splice(i, 1);
      }
    }
  }

  return {
    render,
    bolt,
    destroy: () => {
      bolts.forEach((b) => b.g.destroy());
      [...dots, ...soldiers].forEach((x) => !x.destroyed && x.destroy());
    },
  };
}
