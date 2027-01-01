import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import React from 'react';
import WordWheelWordLine from '../../WordWheelWordLine';
import { Wheel3dProvider } from '../wheel3dContext';

const noop = () => {};
type Props = React.ComponentProps<typeof WordWheelWordLine>;
const props: Props = {
  t: (k) => k, letters: [], centerLetter: 'P', allLetters: ['P', 'N', 'T', 'A', 'H', 'R', 'E'], dir: 'ltr', onRemove: noop, onSubmit: noop,
  isValidating: false, shake: false, feedback: null, acceptedWord: null, acceptedId: 1,
};
const pat = [{ letter: 'P', wheelIndex: -1 }, { letter: 'A', wheelIndex: 2 }, { letter: 'T', wheelIndex: 1 }];
const deep = (p: Partial<Props>) => render(<Wheel3dProvider value={{ on: true, reportCombo: noop }}><WordWheelWordLine {...props} {...p} /></Wheel3dProvider>);

describe('the word above the 3D wheel', () => {
  it('stands as blocks that can still be tapped away', () => {
    const onRemove = vi.fn();
    deep({ letters: pat, onRemove, live: 'word' });
    const blocks = screen.getAllByTestId('built-letter-tile');
    expect(blocks.map((b) => b.getAttribute('data-block'))).toEqual(['live', 'live', 'live']);
    blocks[1].click();
    expect(onRemove).toHaveBeenCalledWith(1);
    expect(screen.getByTestId('word-points-preview').textContent).toBe('+12');
  });

  it('marks a refused and an already found word on the blocks', () => {
    deep({ letters: pat, refused: true, feedback: { message: 'no', type: 'error' } });
    expect(screen.getAllByTestId('built-letter-tile')[0].getAttribute('data-block')).toBe('bad');
  });

  it('turns an accepted word lime with its points standing over it', () => {
    deep({ acceptedWord: 'PAT', acceptedPoints: 18, feedback: { message: '+18', type: 'success' } });
    expect(screen.getByTestId('accepted-word-fly').querySelectorAll('[data-block="ok"]')).toHaveLength(3);
    expect(screen.getByTestId('accepted-points').textContent).toContain('+18');
  });

  it('clears the accepted blocks the moment the next word starts', () => {
    deep({ letters: pat.slice(0, 1), acceptedWord: 'PAT', acceptedPoints: 18, feedback: { message: '+18', type: 'success' } });
    expect(screen.queryByTestId('accepted-word-fly')).toBeNull();
  });

  it('is plain text without the provider', () => {
    render(<WordWheelWordLine {...props} letters={pat} />);
    expect(screen.getAllByTestId('built-letter-tile')[0].hasAttribute('data-block')).toBe(false);
  });
});
