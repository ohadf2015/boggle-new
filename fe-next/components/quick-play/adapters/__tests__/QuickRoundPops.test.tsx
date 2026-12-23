import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RoundNewsSlot } from '@/components/game/RoundNews';
import { QuickRoundPop } from '../QuickRoundPops';

describe('QuickRoundPop', () => {
  it('lands in the reserved news slot, not over the board', () => {
    render(
      <>
        <div data-testid="hud"><RoundNewsSlot shape="row" /></div>
        <div data-testid="board"><QuickRoundPop pop={{ kind: 'first', word: 'storm' } as never} t={(k, p) => `${k} ${p?.word ?? ''}`} /></div>
      </>,
    );
    expect(screen.getByTestId('hud')).toContainElement(screen.getByText(/STORM/));
  });
});
