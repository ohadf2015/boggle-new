/** A ghost hand that shows a move on the player's own board: it runs over a real word, lifts, and starts again. */
import * as THREE from 'three';
import { INK, clamp } from './kit';

const STEP = 0.42;
const REST = 0.75;

function draw(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const x = cv.getContext('2d')!;
  const shape = () => {
    x.beginPath();
    x.roundRect(92, 20, 46, 140, 23);
    x.roundRect(92, 108, 118, 112, 40);
    x.roundRect(48, 122, 70, 44, 22);
  };
  x.lineJoin = 'round';
  x.strokeStyle = INK;
  x.lineWidth = 26;
  shape();
  x.stroke();
  x.fillStyle = '#ffffff';
  shape();
  x.fill();
  x.lineWidth = 9;
  x.lineCap = 'round';
  for (const i of [150, 178]) {
    x.beginPath();
    x.moveTo(i, 112);
    x.lineTo(i, 142);
    x.stroke();
  }
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

export class Hand {
  readonly sprite: THREE.Sprite;
  private readonly mat = new THREE.SpriteMaterial({ map: draw(), transparent: true, depthTest: false, depthWrite: false });
  private since = -1;

  constructor(private readonly size: number) {
    this.sprite = new THREE.Sprite(this.mat);
    // The fingertip is the point that counts.
    this.sprite.center.set(0.45, 0.9);
    this.sprite.renderOrder = 20;
    this.sprite.visible = false;
  }

  /** `at` gives the place of a step. Returns how many steps it holds down now. */
  show(steps: number, t: number, at: (i: number, out: THREE.Vector3) => void): number {
    if (this.since < 0) this.since = t;
    const whole = steps * STEP + REST;
    const k = ((t - this.since) % whole) / STEP;
    const i = Math.min(steps - 1, Math.floor(k));
    const down = k < steps + 0.6;
    at(i, this.sprite.position);
    if (i + 1 < steps) {
      const from = this.sprite.position.clone();
      at(i + 1, this.sprite.position);
      const s = clamp((k - i - 0.35) / 0.65, 0, 1);
      this.sprite.position.lerpVectors(from, this.sprite.position, s * s * (3 - 2 * s));
    }
    this.sprite.scale.setScalar(this.size * (down ? 1 : 1.18));
    this.mat.opacity = down ? 1 : clamp(1 - (k - steps - 0.6) / 0.6, 0, 1);
    this.sprite.visible = true;
    return down ? i + 1 : 0;
  }

  hide(): void {
    this.since = -1;
    this.sprite.visible = false;
  }

  dispose(): void {
    this.mat.map?.dispose();
    this.mat.dispose();
  }
}
