import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import React from 'react';
vi.mock('@/hooks/useDevicePerformance', () => ({ useDevicePerformance: () => ({ isLowEnd: false }) }));
import { WheelStage3d } from '../WheelStage3d';
import { useWheel3dView, useWheelHeat } from '../wheel3dContext';

let renders = 0;
const Game = React.memo(function Game({ combo }: { combo: number }) {
  useWheelHeat(combo);
  renders++;
  return <p>{useWheel3dView().on ? 'deep' : 'flat'}</p>;
});

describe('WheelStage3d', () => {
  it('puts nothing round today\'s wheel', () => {
    render(<WheelStage3d on={false}><Game combo={9} /></WheelStage3d>);
    expect(screen.getByText('flat')).toBeTruthy();
    expect(screen.queryByTestId('board-arena')).toBeNull();
  });

  it('warms the arena with the combo and cools when it breaks, without drawing the game again', () => {
    const { rerender } = render(<WheelStage3d on><Game combo={0} /></WheelStage3d>);
    const heat = () => screen.getByTestId('board-arena').getAttribute('data-heat');
    expect(heat()).toBe('0');
    const before = renders;
    act(() => rerender(<WheelStage3d on><Game combo={5} /></WheelStage3d>));
    expect(heat()).toBe('3');
    expect(renders - before).toBe(1);
    act(() => rerender(<WheelStage3d on><Game combo={0} /></WheelStage3d>));
    expect(heat()).toBe('0');
  });
});
