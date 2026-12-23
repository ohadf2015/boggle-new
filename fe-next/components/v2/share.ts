/** The picture people send: their word, and the crowd of 1,000 with the few who agree lit up. */
import { stripEmoji } from '@/lib/share/stripEmoji';
import { fill, type V2Strings } from './strings';
import { rarityLine } from './hud/Results';

const W = 1080;
const H = 1350;
const INK = '#12121f';

export interface ShareCard {
  word: string;
  n: number;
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

export function drawCard(c: ShareCard): HTMLCanvasElement {
  const { cv, x } = blank('#2b2359', c.rtl);

  // 40 by 25 people: the lit ones say the same word.
  const cols = 40;
  const gap = 25.4;
  const lit = new Set<number>();
  for (let k = 0, i = 517; k < Math.min(1000, c.n); k++, i = (i + 389) % 1000) lit.add(i);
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

  if (c.portrait) x.drawImage(c.portrait, W / 2 - 330, 560, 660, 660);

  x.font = `600 46px ${c.font}`;
  x.fillStyle = '#d9d3f2';
  x.fillText(c.t.shareTitle, W / 2, 110);
  const word = c.word.toUpperCase();
  const size = fit(x, word, c.font, 190, W - 130);
  bold(x, word, W / 2, 270, '#fff6e0', size * 0.16);
  fit(x, rarityLine(c.t, c.n), c.font, 58, W - 160);
  x.fillStyle = '#bfff00';
  x.fillText(rarityLine(c.t, c.n), W / 2, 415);
  x.font = `600 44px ${c.font}`;
  x.fillStyle = '#fff6e0';
  wrap(x, fill(c.t.shareLine, { clue: c.clue }), W - 160).slice(0, 2).forEach((l, i) => x.fillText(l, W / 2, 500 + i * 56));

  foot(x, c.font, c.t.shareCrowd);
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
