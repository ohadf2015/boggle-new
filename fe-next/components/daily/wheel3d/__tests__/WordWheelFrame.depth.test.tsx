import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import React from 'react';
import shell from '@/components/game/shell/gameShell.module.css';
import WordWheelFrame from '../../wheel/WordWheelFrame';
import { Wheel3dProvider } from '../wheel3dContext';

const frame = (
  <WordWheelFrame t={(k) => k} embedded={false} inShell={false} hideCompetitive score={0} thresholds={[]} rivals={[]} mascotRailRef={null} foundWords={null}>
    <p>wheel</p>
  </WordWheelFrame>
);

describe('the desktop frame round the wheel', () => {
  it('lets the lit 3D stage show through its floor', () => {
    render(<Wheel3dProvider value={{ on: true, reportCombo: () => {} }}>{frame}</Wheel3dProvider>);
    expect(screen.getByTestId('game-shell').classList.contains(shell.scene)).toBe(true);
  });
  it('keeps its own floor round today\'s wheel', () => {
    render(frame);
    expect(screen.getByTestId('game-shell').classList.contains(shell.scene)).toBe(false);
  });
});
