// @vitest-environment happy-dom
import { renderHook } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useGameStore } from '@/hooks/gameState';
import { useServerBoardFeed } from '../useServerBoardFeed';

const snap = (clearedBy: string) => ({ grid: [['A']], tileStates: [], clearedBy, word: '', clearedCount: 0, totalMoves: 0 });

describe('useServerBoardFeed', () => {
  beforeEach(() => useGameStore.getState().setBlastBoardUpdate(null));

  it('hands over every snapshot, even two that land before a render', () => {
    const onBoard = vi.fn();
    renderHook(() => useServerBoardFeed(true, onBoard));
    useGameStore.getState().setBlastBoardUpdate(snap('ana'));
    useGameStore.getState().setBlastBoardUpdate(snap('__board_regenerated__'));
    expect(onBoard.mock.calls.map((c) => c[0].clearedBy)).toEqual(['ana', '__board_regenerated__']);
    expect(useGameStore.getState().blastBoardUpdate).toBeNull();
  });

  it('takes a snapshot that was waiting before it mounted (reconnect)', () => {
    useGameStore.getState().setBlastBoardUpdate(snap('__server_reconnect__'));
    const onBoard = vi.fn();
    renderHook(() => useServerBoardFeed(true, onBoard));
    expect(onBoard).toHaveBeenCalledWith(expect.objectContaining({ clearedBy: '__server_reconnect__' }));
  });

  it('leaves snapshots alone outside multiplayer', () => {
    const onBoard = vi.fn();
    renderHook(() => useServerBoardFeed(false, onBoard));
    useGameStore.getState().setBlastBoardUpdate(snap('ana'));
    expect(onBoard).not.toHaveBeenCalled();
  });
});
