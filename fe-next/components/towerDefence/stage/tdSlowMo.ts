import type { Container, Sprite } from 'pixi.js';
import { WORLD_H, WORLD_W } from '@/shared/td/map';
import type { Point } from '@/shared/td/types';
import { cameraFocus } from './tdMotion';

type Pixi = typeof import('pixi.js');
const ZOOM = 0.2;

/**
 * The slow-motion look while a rune strike question is open: the camera leans in on the warded
 * enemy, colour drains, the edges darken with a lavender rim, and a ripple marks the drop.
 * Filters are attached only while the effect is visible, so normal play pays nothing for them.
 */
export async function createSlowMo(pixi: Pixi, stage: Container, world: Container, reduced: boolean) {
  const { AdjustmentFilter, ShockwaveFilter } = await import('pixi-filters');
  const adjust = new AdjustmentFilter({ saturation: 1, contrast: 1, brightness: 1 });
  const wave = new ShockwaveFilter({ amplitude: 18, wavelength: 140, speed: 900, brightness: 1.15, radius: -1 });
  const vignette = makeVignette(pixi);
  stage.addChild(vignette);
  let filtered = false;
  let wasOn = false;
  let grey = 0;
  let waveTime = -1;
  const look = { x: WORLD_W / 2, y: WORLD_H / 2, zoom: 1 };

  function update(mix: number, realDt: number, focus: Point | null, screen: { width: number; height: number }, view: { scale: number; x: number; y: number }, vivid = false) {
    grey += ((vivid ? 0 : mix) - grey) * Math.min(1, realDt * 8);
    const on = mix > 0.02;
    if (on && !wasOn && !reduced) waveTime = 0;
    wasOn = on;
    const zoom = 1 + ZOOM * mix;
    const want = cameraFocus(focus ?? { x: WORLD_W / 2, y: WORLD_H / 2 }, zoom, { w: WORLD_W, h: WORLD_H });
    const ease = Math.min(1, realDt * 6);
    look.x += (want.x - look.x) * ease;
    look.y += (want.y - look.y) * ease;
    look.zoom = zoom;
    const scale = view.scale * zoom;
    const x = view.x + (screen.width / 2 - look.x * scale - view.x) * mix;
    // the word card covers the lower half, so the strike target sits in the upper third
    const y = view.y + (screen.height * (focus ? 0.34 : 0.5) - look.y * scale - view.y) * mix;

    const active = on || waveTime >= 0;
    if (active && !filtered) world.filters = waveTime >= 0 ? [adjust, wave] : [adjust];
    if (!active && filtered) world.filters = [];
    filtered = active;
    if (active) {
      adjust.saturation = 1 - 0.7 * grey;
      adjust.contrast = 1 + 0.12 * grey;
      adjust.brightness = 1 - 0.1 * grey;
      if (waveTime >= 0) {
        waveTime += realDt;
        wave.time = waveTime;
        wave.center = { x: x + look.x * scale, y: y + look.y * scale };
        if (waveTime > 0.7) {
          waveTime = -1;
          world.filters = on ? [adjust] : [];
        }
      }
    }
    vignette.width = screen.width;
    vignette.height = screen.height;
    vignette.alpha = grey;
    vignette.visible = mix > 0.01;
    return { zoom, x, y };
  }

  return {
    update,
    destroy: () => {
      world.filters = [];
      adjust.destroy();
      wave.destroy();
      vignette.destroy(true);
    },
  };
}

function makeVignette(pixi: Pixi): Sprite {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(128, 128, 60, 128, 128, 182);
  grad.addColorStop(0, 'rgba(10,6,30,0)');
  grad.addColorStop(0.7, 'rgba(40,20,80,0.45)');
  grad.addColorStop(0.92, 'rgba(150,110,230,0.55)');
  grad.addColorStop(1, 'rgba(10,6,30,0.85)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const s = new pixi.Sprite(pixi.Texture.from(c));
  s.visible = false;
  return s;
}
