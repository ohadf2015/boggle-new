/** The faces of the LexiClash marshmallow, drawn in ink like the 2D mascot: one sheet, one cell per mood. */
import * as THREE from 'three';
import { INK } from './skins';

export const MOODS = ['smile', 'blink', 'joy', 'oh', 'grr', 'smug', 'cry', 'love'] as const;
export type Mood = (typeof MOODS)[number];

const CELL = 256;
const COLS = 4;
const ROWS = 2;
type Pen = CanvasRenderingContext2D;

const line = (x: Pen, w: number) => { x.strokeStyle = INK; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; };
const path = (x: Pen, d: string) => x.stroke(new Path2D(d));

/** The big glossy eye: dark, a violet glow at the bottom, two lights. */
function eye(x: Pen, cx: number, cy: number, r = 30, wet = false): void {
  x.save();
  x.translate(cx, cy);
  x.scale(1, 1.14);
  x.beginPath();
  x.arc(0, 0, r, 0, 7);
  x.fillStyle = INK;
  x.fill();
  x.clip();
  x.fillStyle = '#4b3f86';
  x.beginPath();
  x.arc(0, r * 0.95, r * 0.72, 0, 7);
  x.fill();
  x.fillStyle = '#fff';
  for (const [dx, dy, k] of [[-0.3, -0.34, 0.36], [0.36, 0.3, 0.17], ...(wet ? [[-0.32, 0.46, 0.22]] : [])]) {
    x.beginPath();
    x.arc(dx * r, dy * r, k * r, 0, 7);
    x.fill();
  }
  x.restore();
}
function cheeks(x: Pen): void {
  x.fillStyle = '#ff8fa8';
  for (const cx of [40, 216]) {
    x.beginPath();
    x.ellipse(cx, 166, 24, 14, 0, 0, 7);
    x.fill();
  }
}
/** An open mouth with a tongue in it. */
function mouth(x: Pen, w: number, h: number, y = 150): void {
  const p = new Path2D(`M${128 - w} ${y}Q128 ${y + h * 0.22} ${128 + w} ${y}Q${128 + w * 0.9} ${y + h} 128 ${y + h}Q${128 - w * 0.9} ${y + h} ${128 - w} ${y}Z`);
  x.fillStyle = '#7a1f3d';
  x.fill(p);
  x.save();
  x.clip(p);
  x.fillStyle = '#ff6f8f';
  x.beginPath();
  x.ellipse(128, y + h, w * 0.72, h * 0.46, 0, 0, 7);
  x.fill();
  x.restore();
  line(x, 6);
  x.stroke(p);
}

const DRAW: Record<Mood, (x: Pen) => void> = {
  smile: (x) => { eye(x, 80, 116); eye(x, 176, 116); line(x, 6); path(x, 'M62 68Q78 56 94 64M162 64Q178 56 194 68'); mouth(x, 17, 25, 152); },
  blink: (x) => { line(x, 8); path(x, 'M58 118Q80 132 102 118M154 118Q176 132 198 118'); mouth(x, 17, 25, 152); },
  joy: (x) => { line(x, 9); path(x, 'M56 122Q80 88 104 122M152 122Q176 88 200 122'); mouth(x, 27, 38, 144); },
  oh: (x) => {
    eye(x, 76, 112, 33); eye(x, 180, 112, 33); line(x, 6); path(x, 'M56 62Q74 46 92 54M164 54Q182 46 200 62');
    x.fillStyle = '#7a1f3d'; x.beginPath(); x.ellipse(128, 168, 13, 17, 0, 0, 7); x.fill(); line(x, 6); x.stroke();
  },
  grr: (x) => {
    eye(x, 80, 122, 27); eye(x, 176, 122, 27); line(x, 10); path(x, 'M52 84L104 102M204 84L152 102');
    x.fillStyle = '#fff'; x.beginPath(); x.roundRect(98, 154, 60, 24, 10); x.fill(); line(x, 6); x.stroke(); line(x, 4); path(x, 'M113 155V177M128 155V177M143 155V177M99 166H157');
  },
  smug: (x) => {
    for (const cx of [80, 176]) {
      eye(x, cx, 118);
      x.clearRect(cx - 38, 78, 76, 33);
      line(x, 8); path(x, `M${cx - 28} 111H${cx + 28}`);
    }
    line(x, 9); path(x, 'M50 78L98 92M206 74Q184 62 160 76'); line(x, 7); path(x, 'M108 156Q132 172 154 150');
  },
  cry: (x) => {
    eye(x, 80, 116, 30, true); eye(x, 176, 116, 30, true); line(x, 7); path(x, 'M56 82Q72 66 94 66M200 82Q184 66 162 66M112 170Q128 152 144 170');
    x.fillStyle = '#7fd4ff';
    for (const cx of [66, 190]) { const p = new Path2D(`M${cx} 140Q${cx - 15} 168 ${cx} 178Q${cx + 15} 168 ${cx} 140Z`); x.fill(p); line(x, 4); x.stroke(p); }
  },
  love: (x) => {
    for (const cx of [80, 176]) {
      const p = new Path2D(`M${cx} 142C${cx - 48} 112 ${cx - 28} 78 ${cx} 100C${cx + 28} 78 ${cx + 48} 112 ${cx} 142Z`);
      x.fillStyle = '#ff3d81'; x.fill(p); line(x, 6); x.stroke(p);
    }
    mouth(x, 22, 30, 150);
  },
};

export function drawFaces(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = CELL * COLS;
  cv.height = CELL * ROWS;
  const x = cv.getContext('2d')!;
  MOODS.forEach((m, i) => {
    x.save();
    x.translate((i % COLS) * CELL, Math.floor(i / COLS) * CELL);
    x.beginPath();
    x.rect(0, 0, CELL, CELL);
    x.clip();
    cheeks(x);
    DRAW[m](x);
    x.restore();
  });
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** One flat face per mood: swapping a mood swaps the shape, never the texture. */
export function faceShape(mood: Mood, w: number, h: number): THREE.PlaneGeometry {
  const g = new THREE.PlaneGeometry(w, h);
  const i = MOODS.indexOf(mood);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let k = 0; k < 4; k++) uv.setXY(k, ((i % COLS) + uv.getX(k)) / COLS, (ROWS - 1 - Math.floor(i / COLS) + uv.getY(k)) / ROWS);
  return g;
}
