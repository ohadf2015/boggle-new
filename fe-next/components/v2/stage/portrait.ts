import * as THREE from 'three';
import type { Look } from '@/shared/v2/types';
import { Character } from './character';
import { Kit, dropMaterials } from './kit';

/** A still of one character, on a see-through background, for the picture people share. */
export function drawPortrait(renderer: THREE.WebGLRenderer, kit: Kit, look: Look, champion: boolean, size: number): HTMLCanvasElement {
  const scene = new THREE.Scene();
  const sun = new THREE.DirectionalLight('#fff4dc', 2.1);
  sun.position.set(3, 7, 5);
  const who = new Character(kit);
  who.wear(look, champion);
  who.mood('joy');
  who.locked = true;
  who.root.rotation.y = -0.25;
  who.facing = -0.25;
  who.tick(0.016, 0.2);
  scene.add(new THREE.HemisphereLight('#ffffff', '#8f7fd0', 1.7), sun, who.root);
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  cam.position.set(0, 1.5, 6.2);
  cam.lookAt(0, 1.02, 0);

  const cv = snapshot(renderer, scene, cam, size);
  dropMaterials(who.root, kit);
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
