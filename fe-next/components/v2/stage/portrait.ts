import * as THREE from 'three';
import type { Look } from '@/shared/v2/types';
import { Character } from './character';
import { Kit, dropMaterials } from './kit';
import { Sun, mirror } from './light';
import type { Mess } from './mess';

/** A still of one character, on a see-through background, for the picture people share. */
export function drawPortrait(renderer: THREE.WebGLRenderer, kit: Kit, look: Look, champion: boolean, size: number, mess: Mess | null = null): HTMLCanvasElement {
  const scene = new THREE.Scene();
  mirror(scene, kit);
  const sun = new Sun();
  const who = new Character(kit);
  who.wear(look, champion);
  who.mess(mess);
  who.mood('joy');
  who.locked = true;
  who.root.rotation.y = -0.25;
  who.facing = -0.25;
  who.tick(0.016, 0.2);
  scene.add(sun.sky, sun.light, sun.light.target, who.root);
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  cam.position.set(0, 1.5, 6.2);
  cam.lookAt(0, 1.02, 0);

  const cv = snapshot(renderer, scene, cam, size);
  sun.light.dispose();
  dropMaterials(who.root, kit);
  return cv;
}

/**
 * The podium as it stands right now. Drawn on the game's own canvas, just before the frame that covers it:
 * an off-screen target would make every material compile again and stop the game for a tenth of a second.
 */
export function groupPhoto(renderer: THREE.WebGLRenderer, scene: THREE.Scene, people: number, size: number): HTMLCanvasElement {
  const cam = new THREE.PerspectiveCamera(30, 1, 0.5, 200);
  cam.position.set(0, 3.1, people > 3 ? 13.6 : 11.4);
  cam.lookAt(0, 2.15, -0.4);
  const from = renderer.domElement;
  const side = Math.min(from.width, from.height);
  const view = renderer.getViewport(new THREE.Vector4());
  const square = side / renderer.getPixelRatio();
  renderer.setViewport(0, 0, square, square);
  renderer.render(scene, cam);
  renderer.setViewport(view);
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  cv.getContext('2d')!.drawImage(from, 0, from.height - side, side, side, 0, 0, size, size);
  return cv;
}

/** Draw a scene once, off the screen, on a see-through square. */
export function snapshot(renderer: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.Camera, size: number): HTMLCanvasElement {
  const target = new THREE.WebGLRenderTarget(size, size, { samples: 4, colorSpace: THREE.SRGBColorSpace });
  const clear = renderer.getClearAlpha();
  renderer.setClearAlpha(0);
  renderer.setRenderTarget(target);
  renderer.clear();
  renderer.render(scene, cam);
  const px = new Uint8Array(size * size * 4);
  renderer.readRenderTargetPixels(target, 0, 0, size, size, px);
  renderer.setRenderTarget(null);
  renderer.setClearAlpha(clear);
  target.dispose();

  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const x = cv.getContext('2d')!;
  const img = x.createImageData(size, size);
  // The graphics chip counts rows from the bottom.
  for (let y = 0; y < size; y++) img.data.set(px.subarray((size - 1 - y) * size * 4, (size - y) * size * 4), y * size * 4);
  x.putImageData(img, 0, 0);
  return cv;
}
