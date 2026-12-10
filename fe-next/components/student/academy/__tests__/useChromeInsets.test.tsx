import { describe, it, expect, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useChromeInsets } from '../useChromeInsets';

function box(top: number, height: number): HTMLElement {
  const el = document.createElement('div');
  el.getBoundingClientRect = () => ({ top, bottom: top + height, height, left: 0, right: 390, width: 390, x: 0, y: top, toJSON: () => ({}) }) as DOMRect;
  return el;
}

const insetsFor = (bottomBarTop: number) => {
  const refs = { hub: { current: box(0, 844) }, top: { current: box(0, 80) }, bottom: { current: box(bottomBarTop, 844 - bottomBarTop) } };
  return renderHook(() => useChromeInsets(refs.hub, refs.top, refs.bottom, [])).result.current;
};

describe('useChromeInsets', () => {
  afterEach(() => document.documentElement.style.removeProperty('--cookie-consent-height'));

  it('GIVEN the cookie bar lifts the bottom chrome by its height THEN the map keeps the insets it had, so its islands do not move', () => {
    const atRest = insetsFor(614);
    document.documentElement.style.setProperty('--cookie-consent-height', '138px');
    expect(insetsFor(614 - 138)).toEqual(atRest);
  });
});
