import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import React from 'react';
import WheelDisc from '../../wheel/WheelDisc';
import { Wheel3dProvider } from '../wheel3dContext';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en' }) }));

const noop = () => {};
const disc = (p: Partial<React.ComponentProps<typeof WheelDisc>> = {}) => (
  <WheelDisc
    orbitRef={{ current: null }} centerLetter="P" outerLetters={['N', 'T', 'A', 'H', 'R', 'E']} builtIndices={[]}
    pointerPosRef={{ current: null }} draggingRef={{ current: false }} onPointerDown={noop} onPointerMove={noop} onPointerUp={noop}
    onPress={noop} onHoldStart={noop} onHoldEnd={noop} holdActiveIndex={null} fx={null} reducedMotion={false} {...p}
  />
);
const deep = (p: Partial<React.ComponentProps<typeof WheelDisc>> = {}) => (
  <Wheel3dProvider value={{ on: true, reportCombo: noop }}>{disc(p)}</Wheel3dProvider>
);
const good = { id: 7, kind: 'good' as const, indices: [-1, 2, 1], letters: ['P', 'A', 'T'], points: 12, coverage: 'none' as const };

afterEach(() => vi.useRealTimers());

describe('WheelDisc in 3D', () => {
  it('stays today\'s wheel without the provider (multiplayer, Quick Play, how to play)', () => {
    render(disc({ wordCount: 4 }));
    expect(screen.queryByTestId('wheel-plate')).toBeNull();
    expect(screen.getByTestId('wheel-orbit').hasAttribute('data-depth')).toBe(false);
  });

  it('stands on a plate with a lamp lit for every word found', () => {
    const { container } = render(deep({ wordCount: 4 }));
    expect(screen.getByTestId('wheel-orbit').hasAttribute('data-depth')).toBe(true);
    expect(container.querySelectorAll('[data-lamp]')).toHaveLength(40);
    expect(container.querySelectorAll('[data-lamp="1"]')).toHaveLength(4);
  });

  it('lights the newest lamp on the word that earned it, and not again on a miss', () => {
    const { container, rerender } = render(deep({ fx: good, wordCount: 4 }));
    expect(container.querySelectorAll('[data-fresh]')).toHaveLength(1);
    rerender(deep({ fx: { ...good, id: 8, kind: 'bad' }, wordCount: 4 }));
    expect(container.querySelectorAll('[data-fresh]')).toHaveLength(0);
    expect(container.querySelectorAll('[data-lamp="1"]')).toHaveLength(4);
  });

  it('keeps every letter a button in the same place', () => {
    const at = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>('[data-wheel-letter]')].map((b) => [b.dataset.wheelLetter, b.style.left, b.style.top, b.style.width]);
    const flat = at(render(disc()).container);
    expect(at(render(deep()).container)).toEqual(flat);
    expect(flat).toHaveLength(7);
  });

  it('lets the letters of an accepted word jump, then puts them back by itself', () => {
    vi.useFakeTimers();
    const { container } = render(deep({ fx: good, wordCount: 1 }));
    expect(container.querySelectorAll('[data-wheel-celebrate]')).toHaveLength(3);
    expect(screen.queryAllByTestId('wheel-letter-burst')).toHaveLength(0);
    act(() => { vi.advanceTimersByTime(1500); });
    expect(container.querySelectorAll('[data-wheel-celebrate]')).toHaveLength(0);
  });
});
