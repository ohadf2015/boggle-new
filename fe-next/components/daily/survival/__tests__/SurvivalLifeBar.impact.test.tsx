import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { SurvivalLifeBar } from '../SurvivalLifeBar';

const bar = (lifePoints: number, extra: Partial<React.ComponentProps<typeof SurvivalLifeBar>> = {}) => (
  <SurvivalLifeBar lifePoints={lifePoints} isGameOver={false} isLifeGaining={false} lifeGainAmount={null} skipAnimations={false} onLifeGainComplete={() => {}} {...extra} />
);

describe('SurvivalLifeBar impact', () => {
  it('Given a word buys life, Then the gained span of the bar lights up', () => {
    const { rerender } = render(bar(80));
    rerender(bar(92, { isLifeGaining: true, lifeGainAmount: 12 }));
    const band = screen.getByTestId('life-gain-band');
    expect(band.style.insetInlineStart).toBe('80%');
    expect(band.style.width).toBe('12%');
  });

  it('Given a gain that hits the cap, Then only the span actually filled lights up', () => {
    const { rerender } = render(bar(97));
    rerender(bar(100, { isLifeGaining: true, lifeGainAmount: 7 }));
    expect(screen.getByTestId('life-gain-band').style.width).toBe('3%');
  });

  it('Given calm motion, Then no gain band is drawn', () => {
    const { rerender } = render(bar(80, { skipAnimations: true }));
    rerender(bar(92, { skipAnimations: true, isLifeGaining: true, lifeGainAmount: 12 }));
    expect(screen.queryByTestId('life-gain-band')).toBeNull();
  });
});
