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

export function drawCard(c: ShareCard): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const x = cv.getContext('2d')!;
  x.fillStyle = '#2b2359';
  x.fillRect(0, 0, W, H);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.direction = c.rtl ? 'rtl' : 'ltr';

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

  x.fillStyle = INK;
  x.fillRect(0, H - 120, W, 120);
  x.font = `700 58px ${c.font}`;
  x.fillStyle = '#bfff00';
  x.fillText('LexiClash', W / 2, H - 76);
  x.font = `500 28px ${c.font}`;
  x.fillStyle = '#d9d3f2';
  x.fillText(c.t.shareCrowd, W / 2, H - 28);
  return cv;
}

/** Hand the picture to the phone's own share sheet, or save it where there is none. */
export async function sharePicture(cv: HTMLCanvasElement, text: string, url: string): Promise<'shared' | 'saved' | 'closed'> {
  const blob = await new Promise<Blob | null>((ok) => cv.toBlob(ok, 'image/png'));
  if (!blob) return 'closed';
  const file = new File([blob], 'lexiclash-rarest-word.png', { type: 'image/png' });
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
