import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { WordCraftBoard } from '../WordCraftBoard';
import { createBoard } from '@/lib/word-craft/board';
import type { PlacedTile } from '@/lib/word-craft/types';
import { es } from '@/translations/es.js';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (path: string, params?: Record<string, string | number>) => {
      const value = path.split('.').reduce<any>((node, key) => node?.[key], es);
      if (typeof value !== 'string') throw new Error(`missing es translation: ${path}`);
      return value.replace(/\{\{(\w+)\}\}/g, (_, key) => String((typeof params === 'object' ? params : {})[key]));
    },
  }),
}));

describe('WordCraftBoard — aria-label tile state for screen readers', () => {
  it('empty cell reads its position and state in the active language', () => {
    render(
      <WordCraftBoard
        board={createBoard(15)}
        pendingPlacements={[]}
        onCellClick={() => {}}
      />,
    );
    const cell = document.querySelector('[data-board-cell="0,0"]') as HTMLElement;
    expect(cell.getAttribute('aria-label')).toBe('Fila 1, columna 1: vacía');
  });

  it('pending cell announces letter and pending state', () => {
    const pending: PlacedTile[] = [
      { row: 7, col: 7, letter: 'A', value: 1, isBlank: false, rackTileId: 'r-1' },
    ];
    render(
      <WordCraftBoard
        board={createBoard(15)}
        pendingPlacements={pending}
        onCellClick={() => {}}
      />,
    );
    const cell = document.querySelector('[data-board-cell="7,7"]') as HTMLElement;
    const label = cell.getAttribute('aria-label') ?? '';
    expect(label).toBe('Fila 8, columna 8: A, sin enviar');
  });

  it('placed cell announces its letter and owner (your / rival)', () => {
    const board = createBoard(15);
    board.cells[5][5].tile = { row: 5, col: 5, letter: 'Q', value: 10, isBlank: false, rackTileId: 'r-q' };
    board.cells[5][5].claim = 'player';
    render(
      <WordCraftBoard
        board={board}
        pendingPlacements={[]}
        onCellClick={() => {}}
      />,
    );
    const cell = document.querySelector('[data-board-cell="5,5"]') as HTMLElement;
    const label = cell.getAttribute('aria-label') ?? '';
    expect(label).toBe('Fila 6, columna 6: Q, tuya');
  });

  it('center cell never announces "center start" (no center star in Conquest)', () => {
    render(
      <WordCraftBoard
        board={createBoard(15)}
        pendingPlacements={[]}
        onCellClick={() => {}}
        isFirstMove
      />,
    );
    const cell = document.querySelector('[data-board-cell="7,7"]') as HTMLElement;
    const label = cell.getAttribute('aria-label') ?? '';
    expect(label).not.toContain('center start');
  });
});
