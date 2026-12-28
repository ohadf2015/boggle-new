import { animate, later, spawn, type FxState } from '../fxCore';

const JUMP_MS = 620;
const JUMP_STAGGER_MS = 45;
const GAIN_MS = 1150;
const RIPPLE_REACH = 2.3;

const nodesOf = (container: HTMLElement, key: string) =>
  [...container.querySelectorAll<HTMLElement>(`[data-tile][data-key="${key}"], [data-gk="${key}"]`)];

const tileOf = (container: HTMLElement, key: string) =>
  container.querySelector<HTMLElement>(`[data-tile][data-key="${key}"]`);

/** Letters that already made a word keep lime sides until the grid changes. */
export function markWorked(container: HTMLElement, keys: string[]): void {
  for (const key of keys) tileOf(container, key)?.setAttribute('data-worked', '');
}

const traces = new WeakMap<HTMLElement, Map<string, string[]>>();

/** Which letters a word was traced on, kept past the next word's start so a late verdict marks the right ones. */
export function rememberTrace(container: HTMLElement, word: string, keys: string[]): void {
  const seen = traces.get(container) ?? new Map<string, string[]>();
  traces.set(container, seen.set(word, keys));
}

export const traceOf = (container: HTMLElement, word: string): string[] | undefined => traces.get(container)?.get(word);

export function clearWorked(container: HTMLElement): void {
  traces.delete(container);
  container.querySelectorAll('[data-worked]').forEach((el) => el.removeAttribute('data-worked'));
}

/** The word's blocks leave their wells, flip lime in the air and land again; the letters around them bob. */
export function jumpWord(container: HTMLElement, s: FxState): void {
  const layer = container.querySelector<HTMLElement>('[data-board-fx]');
  if (!layer) return;
  const total = JUMP_MS + s.keys.length * JUMP_STAGGER_MS;
  s.keys.forEach((key, i) => {
    const tile = tileOf(container, key);
    if (!tile) return;
    const block = spawn(container, layer, 'data-jump', tile.dataset.letter);
    block.style.left = `${tile.offsetLeft}px`;
    block.style.top = `${tile.offsetTop}px`;
    block.style.width = `${tile.offsetWidth}px`;
    block.style.height = `${tile.offsetHeight}px`;
    block.style.zIndex = String(i + 1);
    const tilt = i % 2 ? 9 : -9;
    animate(container, block, [
      { transform: 'translateY(-10%) scale(1.06) rotate(0deg)' },
      { transform: `translateY(-58%) scale(1.3) rotate(${tilt}deg)`, offset: 0.42, easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)' },
      { transform: 'translateY(4%) scale(0.97) rotate(0deg)', offset: 0.82 },
      { transform: 'none' },
    ], { duration: JUMP_MS, delay: i * JUMP_STAGGER_MS, easing: 'cubic-bezier(0.1, 0.7, 0.3, 1)', fill: 'both' });
    nodesOf(container, key).forEach((el) => el.setAttribute('data-fx', 'jump'));
  });
  ripple(container, s.keys);
  const keys = s.keys;
  later(container, total, () => {
    layer.querySelectorAll('[data-jump]').forEach((n) => n.remove());
    keys.forEach((key) => nodesOf(container, key).forEach((el) => {
      if (el.getAttribute('data-fx') === 'jump') el.removeAttribute('data-fx');
    }));
  });
}

function ripple(container: HTMLElement, keys: string[]): void {
  const [row, col] = (keys[keys.length - 1] ?? '').split('-').map(Number);
  container.querySelectorAll<HTMLElement>('[data-tile][data-letter]').forEach((tile) => {
    const key = tile.dataset.key ?? '';
    const far = Math.hypot(Number(tile.dataset.row) - row, Number(tile.dataset.col) - col);
    if (!tile.dataset.letter || keys.includes(key) || far > RIPPLE_REACH) return;
    const up = `translateY(${-16 + far * 4}%)`;
    nodesOf(container, key).forEach((el) => {
      animate(container, el, [{ transform: 'none' }, { transform: up }, { transform: 'none' }], { duration: 300, delay: 90 + far * 70, easing: 'ease-out' });
    });
  });
}

/** "+N" as standing 3D figures: over the board, or on it when the word chip owns the space above. */
export function popGain(container: HTMLElement, score: number | undefined): void {
  const layer = container.querySelector<HTMLElement>('[data-board-fx]');
  const grid = container.querySelector<HTMLElement>('[role="grid"]');
  if (!layer || !grid || !score || score <= 0) return;
  layer.querySelectorAll('[data-gain]').forEach((n) => n.remove());
  const gain = spawn(container, layer, 'data-gain', `+${score}`);
  gain.setAttribute('data-n', `+${score}`);
  const chip = container.ownerDocument.querySelector<HTMLElement>('[data-board-fly-target]')?.getBoundingClientRect();
  const chipAbove = !!chip && chip.width > 0 && chip.bottom <= grid.getBoundingClientRect().top + 8;
  gain.setAttribute('data-at', chipAbove ? 'on' : 'over');
  animate(container, gain, [
    { transform: 'translate(-50%, -30%) scale(0.2) rotate(-14deg)', opacity: 0 },
    { transform: 'translate(-50%, -50%) scale(1.14) rotate(-5deg)', opacity: 1, offset: 0.2 },
    { transform: 'translate(-50%, -50%) scale(1) rotate(-4deg)', opacity: 1, offset: 0.32 },
    { transform: 'translate(-50%, -56%) scale(1) rotate(-4deg)', opacity: 1, offset: 0.74 },
    { transform: 'translate(-50%, -120%) scale(0.9) rotate(-4deg)', opacity: 0 },
  ], { duration: GAIN_MS, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)', fill: 'both' });
  later(container, GAIN_MS + 50, () => gain.remove());
}
