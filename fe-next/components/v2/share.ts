/** The picture people send: their word, and the crowd of 1,000 with the few who agree lit up. */
import { stripEmoji } from '@/lib/share/stripEmoji';
import { fill, type V2Strings } from './strings';

const W = 1080;
const H = 1350;
const INK = '#12121f';

export interface ShareCard {
  word: string;
  /** Why it was good. */
  line: string;
  /** Rarest Word only: how many in the crowd of 1,000 say it too, and to which clue. */
  n?: number;
  clue: string;
  portrait: HTMLCanvasElement | null;
  font: string;
  rtl: boolean;
  t: V2Strings;
}

function fit(x: CanvasRenderingContext2D, text: string, font: string, size: number, max: number): number {
  let s = size;
  do x.font = `700 ${s}px ${font}`;
  while (x.measureText(text).width > max && (s -= 4) > 24);
  return s;
}
function wrap(x: CanvasRenderingContext2D, text: string, max: number): string[] {
  const lines: string[] = [];
  let line = '';
  // Japanese has no spaces to break at.
  const parts = /\s/.test(text) ? text.split(/(?<=\s)/) : [...text];
  for (const p of parts) {
    if (line && x.measureText(line + p).width > max) {
      lines.push(line.trim());
      line = '';
    }
    line += p;
  }
  return [...lines, line.trim()];
}
/** Cream letters with a thick dark edge, like the rest of the game. */
function bold(x: CanvasRenderingContext2D, text: string, cx: number, y: number, color: string, edge: number): void {
  x.lineJoin = 'round';
  x.strokeStyle = INK;
  x.lineWidth = edge;
  x.strokeText(text, cx, y);
  x.fillStyle = color;
  x.fillText(text, cx, y);
}

function blank(color: string, rtl: boolean): { cv: HTMLCanvasElement; x: CanvasRenderingContext2D } {
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const x = cv.getContext('2d')!;
  x.fillStyle = color;
  x.fillRect(0, 0, W, H);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.direction = rtl ? 'rtl' : 'ltr';
  return { cv, x };
}
function foot(x: CanvasRenderingContext2D, font: string, line: string): void {
  x.fillStyle = INK;
  x.fillRect(0, H - 120, W, 120);
  x.font = `700 58px ${font}`;
  x.fillStyle = '#bfff00';
  x.fillText('LexiClash', W / 2, H - 76);
  x.font = `500 28px ${font}`;
  x.fillStyle = '#d9d3f2';
  x.fillText(line, W / 2, H - 28);
}

function crowd(x: CanvasRenderingContext2D, n: number): void {
  // 40 by 25 people: the lit ones say the same word.
  const cols = 40;
  const gap = 25.4;
  const lit = new Set<number>();
  for (let k = 0, i = 517; k < Math.min(1000, n); k++, i = (i + 389) % 1000) lit.add(i);
  const left = (W - (cols - 1) * gap) / 2;
  for (let i = 0; i < 1000; i++) {
    const px = left + (i % cols) * gap;
    const py = 640 + Math.floor(i / cols) * gap * 0.94;
    const on = lit.has(i);
    x.fillStyle = on ? '#bfff00' : '#4a3f93';
    x.beginPath();
    x.arc(px, py, on ? 11 : 8, 0, 7);
    x.fill();
  }
}

export function drawCard(c: ShareCard): HTMLCanvasElement {
  const { cv, x } = blank('#2b2359', c.rtl);

  if (c.n !== undefined) crowd(x, c.n);
  if (c.portrait) x.drawImage(c.portrait, W / 2 - 330, 560, 660, 660);

  x.font = `600 46px ${c.font}`;
  x.fillStyle = '#d9d3f2';
  x.fillText(c.n === undefined ? c.t.award.bigpop : c.t.shareTitle, W / 2, 110);
  const word = c.word.toUpperCase();
  const size = fit(x, word, c.font, 190, W - 130);
  bold(x, word, W / 2, 270, '#fff6e0', size * 0.16);
  fit(x, c.line, c.font, 58, W - 160);
  x.fillStyle = '#bfff00';
  x.fillText(c.line, W / 2, 415);
  x.font = `600 44px ${c.font}`;
  x.fillStyle = '#fff6e0';
  if (c.clue) wrap(x, fill(c.t.shareLine, { clue: c.clue }), W - 160).slice(0, 2).forEach((l, i) => x.fillText(l, W / 2, 500 + i * 56));

  foot(x, c.font, c.n === undefined ? c.t.games.blast : c.t.shareCrowd);
  return cv;
}

export interface MapCard {
  /** Percent of the globe. */
  n: number;
  /** Longest word; empty when there was none. */
  word: string;
  planet: HTMLCanvasElement | null;
  font: string;
  rtl: boolean;
  t: V2Strings;
}

/** My globe at the last second, in everybody's colours. */
export function drawMap(c: MapCard): HTMLCanvasElement {
  const { cv, x } = blank('#123a5c', c.rtl);
  // A few stars, always in the same places.
  x.fillStyle = '#7fb2dd';
  for (let i = 0; i < 70; i++) x.fillRect((i * 397) % W, (i * 613) % (H - 130), 5, 5);
  if (c.planet) x.drawImage(c.planet, W / 2 - 470, 300, 940, 940);
  const line = fill(c.t.globe.shareTitle, { n: c.n });
  const size = fit(x, line, c.font, 96, W - 110);
  bold(x, line, W / 2, 130, '#bfff00', size * 0.2);
  if (c.word) {
    const word = fill(c.t.globe.yourLongest, { word: c.word.toUpperCase() });
    const s = fit(x, word, c.font, 52, W - 160);
    bold(x, word, W / 2, 235, '#fff6e0', s * 0.2);
  }
  foot(x, c.font, c.t.globe.shareLine);
  return cv;
}

export interface BoardCard {
  word: string;
  /** Where the word runs on the board. */
  path: readonly number[];
  letters: string;
  /** Nobody else in the room had it. */
  only: boolean;
  /** Another game's board: its own words and colours. */
  look?: { title: string; line: string; back: string; rim: string; bed: string; lit: string };
  font: string;
  rtl: boolean;
  t: V2Strings;
}

/** The board of the game with my word on it, so whoever gets the picture starts looking at once. */
export function drawBoard(c: BoardCard): HTMLCanvasElement {
  const look = c.look ?? { title: c.only ? c.t.classic.shareTitle : c.t.award.longest, line: c.t.classic.shareLine, back: '#1f6fb0', rim: '#ff7a45', bed: '#3b2f86', lit: '#bfff00' };
  const { cv, x } = blank(look.back, c.rtl);
  const side = Math.round(Math.sqrt(c.letters.length));
  const step = 150;
  const mid = 775;
  const box = (px: number, py: number, w: number, r: number, color: string, edge: number) => {
    x.beginPath();
    x.roundRect(px - w / 2, py - w / 2, w, w, r);
    x.fillStyle = color;
    x.fill();
    x.lineWidth = edge;
    x.strokeStyle = INK;
    x.stroke();
  };
  const at = (i: number) => ({ px: W / 2 + (Math.floor(i / side) - (side - 1) / 2) * step, py: mid - ((i % side) - (side - 1) / 2) * step });
  box(W / 2, mid, side * step + 50, 52, look.rim, 12);
  box(W / 2, mid, side * step + 8, 34, look.bed, 8);
  [...c.letters].forEach((ch, i) => {
    const { px, py } = at(i);
    box(px, py, step - 18, 30, c.path.includes(i) ? look.lit : '#fff3da', 7);
  });
  x.lineJoin = x.lineCap = 'round';
  for (const [color, width] of [[INK, 30], ['#ffffff', 14]] as const) {
    x.beginPath();
    c.path.forEach((i, k) => { const { px, py } = at(i); if (k) x.lineTo(px, py); else x.moveTo(px, py); });
    x.strokeStyle = color;
    x.lineWidth = width;
    x.stroke();
  }
  // The letters stay on top of the line.
  [...c.letters].forEach((ch, i) => {
    const { px, py } = at(i);
    if (c.path.includes(i)) box(px, py, step - 62, 26, look.lit, 0.01);
    x.font = `700 92px ${c.font}`;
    x.fillStyle = INK;
    x.fillText(ch.toUpperCase(), px, py + 6);
  });
  x.font = `600 46px ${c.font}`;
  x.fillStyle = '#fff6e0';
  fit(x, look.title, c.font, 52, W - 140);
  x.fillText(look.title, W / 2, 100);
  const word = c.word.toUpperCase();
  const size = fit(x, word, c.font, 170, W - 130);
  bold(x, word, W / 2, 245, look.lit, size * 0.16);
  foot(x, c.font, look.line);
  return cv;
}

/** The group photo, stuck on a card like one from a photo booth. */
export function drawPhoto(photo: HTMLCanvasElement, c: { caption: string; font: string; rtl: boolean; t: V2Strings }): HTMLCanvasElement {
  const { cv, x } = blank('#ff5cab', c.rtl);
  x.save();
  x.translate(W / 2, 590);
  x.rotate(-0.025);
  x.fillStyle = INK;
  x.fillRect(-470 + 14, -520 + 16, 940, 1080);
  x.fillStyle = '#fff6e0';
  x.fillRect(-470, -520, 940, 1080);
  x.drawImage(photo, -430, -480, 860, 860);
  x.lineWidth = 10;
  x.strokeStyle = INK;
  x.strokeRect(-430, -480, 860, 860);
  x.strokeRect(-470, -520, 940, 1080);
  fit(x, c.caption, c.font, 60, 840);
  x.fillStyle = INK;
  x.fillText(c.caption, 0, 470);
  x.restore();
  foot(x, c.font, c.t.title);
  return cv;
}

/** Hand the picture to the phone's own share sheet, or save it where there is none. */
export async function sharePicture(cv: HTMLCanvasElement, text: string, url: string, name: string): Promise<'shared' | 'saved' | 'closed'> {
  const blob = await new Promise<Blob | null>((ok) => cv.toBlob(ok, 'image/png'));
  if (!blob) return 'closed';
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: `${stripEmoji(text)} ${url}` });
      return 'shared';
    } catch (err) {
      // Closing the share sheet is an answer too; anything else falls through to saving.
      if ((err as Error).name === 'AbortError') return 'closed';
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  return 'saved';
}
