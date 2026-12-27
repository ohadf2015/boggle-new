import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { COLS, ROWS } from '@/shared/v2/blast/tower';
import { CELLS, NEAR, SIDE } from '@/shared/v2/classic/board';
import type { BlastView } from '@/shared/v2/blast/types';
import { Swipe } from '../stage/tower/Swipe';

const N = COLS * ROWS;
/** Column by column from the bottom: ids are 100 + the place. */
const at = (c: number, r: number) => 100 + c * ROWS + r;
const board = (put: Record<number, string>) => ({ ids: Array.from({ length: N }, (_, i) => 100 + i), letters: Array.from({ length: N }, (_, i) => put[100 + i] ?? 'x').join(''), kinds: '.'.repeat(N) }) as unknown as BlastView;
const CAT = { [at(2, 3)]: 'c', [at(3, 3)]: 'a', [at(4, 3)]: 't' };

describe('ways to spell on the tower', () => {
  let under = -1;
  const hooks = { onFeel: vi.fn(async () => true), onPop: vi.fn(async () => null as string | null), onSpell: vi.fn(), onAim: vi.fn() };
  let s: Swipe;
  const finger = (type: string, id: number) => { under = id; s.event({ type, pointerId: 1, clientX: 0, clientY: 0, target: null } as unknown as PointerEvent); };
  const tap = (id: number) => { finger('pointerdown', id); finger('pointerup', id); };
  beforeEach(() => { vi.useFakeTimers(); vi.clearAllMocks(); s = new Swipe(hooks, () => under, () => {}); s.sync(board(CAT)); });
  afterEach(() => vi.useRealTimers());

  it('takes letters one tap at a time, and the last one again sends the word', () => {
    [at(2, 3), at(3, 3), at(4, 3)].forEach(tap);
    expect(s.path).toEqual([at(2, 3), at(3, 3), at(4, 3)]);
    expect(hooks.onPop).not.toHaveBeenCalled();
    tap(at(4, 3));
    expect(hooks.onPop).toHaveBeenCalledWith([at(2, 3), at(3, 3), at(4, 3)]);
  });
  it('goes back to a letter tapped earlier, and starts over on one too far away', () => {
    [at(2, 3), at(3, 3), at(4, 3), at(3, 3)].forEach(tap);
    expect(s.path).toEqual([at(2, 3), at(3, 3)]);
    tap(at(0, 0));
    expect(s.path).toEqual([at(0, 0)]);
  });
  it('still sends a swipe when the finger goes up', () => {
    finger('pointerdown', at(2, 3));
    under = at(3, 3);
    s.event({ type: 'pointermove', pointerId: 1, clientX: 5, clientY: 0, target: null } as unknown as PointerEvent);
    finger('pointerup', at(3, 3));
    expect(hooks.onPop).toHaveBeenCalledWith([at(2, 3), at(3, 3)]);
  });
  it.each([['the letter it starts on', at(2, 3)], ['a letter next to it', at(1, 3)]])('a swipe is its own word after a stray tap on %s', (_, stray) => {
    tap(stray);
    finger('pointerdown', at(2, 3));
    for (const [k, id] of [at(3, 3), at(4, 3)].entries()) {
      under = id;
      s.event({ type: 'pointermove', pointerId: 1, clientX: 5 * (k + 1), clientY: 0, target: null } as unknown as PointerEvent);
    }
    finger('pointerup', at(4, 3));
    expect(hooks.onPop).toHaveBeenCalledWith([at(2, 3), at(3, 3), at(4, 3)]);
  });
  it('lets go of a tapped letter that nobody follows up', () => {
    tap(at(2, 3));
    vi.advanceTimersByTime(9000);
    expect(s.path).toEqual([]);
  });
  it('spells with arrows, space and enter', () => {
    const right = { step: [1, 0] as const };
    s.key({ step: [0, 0] });
    expect(s.cursor).toBe(at(2, 3));
    s.key({ letter: ' ' }); s.key(right); s.key({ letter: ' ' }); s.key(right); s.key({ letter: ' ' });
    expect(s.path).toEqual([at(2, 3), at(3, 3), at(4, 3)]);
    s.key('del');
    expect(s.path).toEqual([at(2, 3), at(3, 3)]);
    s.key('go');
    expect(hooks.onPop).toHaveBeenCalledWith([at(2, 3), at(3, 3)]);
  });
  it('keeps the cursor on the tower, and escape clears everything', () => {
    for (let k = 0; k < 12; k++) s.key({ step: [-1, 1] });
    expect(s.cursor).toBe(at(0, ROWS - 1));
    s.key({ letter: ' ' });
    s.key('clear');
    expect(s.path).toEqual([]);
    expect(s.cursor).toBe(-1);
  });
});

describe('the same finger on the board of Classic', () => {
  it('knows its own shape: five by five, with the cursor inside it', () => {
    const hooks = { onFeel: vi.fn(async () => true), onPop: vi.fn(async () => null), onSpell: vi.fn(), onAim: vi.fn() };
    const s = new Swipe(hooks, () => -1, () => {}, { cols: SIDE, rows: SIDE, near: NEAR });
    s.sync({ ids: Array.from({ length: CELLS }, (_, i) => i), letters: 'catxx'.padEnd(CELLS, 'x'), kinds: '.'.repeat(CELLS) });
    for (let k = 0; k < 12; k++) s.key({ step: [1, 1] });
    expect(s.cursor).toBe(CELLS - 1);
    s.key('clear');
    for (const letter of ['C', 'A', 'T']) s.key({ letter });
    expect(s.path).toEqual([0, 1, 2]);
    s.key('go');
    expect(hooks.onPop).toHaveBeenCalledWith([0, 1, 2]);
  });
});
