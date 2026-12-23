import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const click = vi.hoisted(() => vi.fn());
vi.mock('@/utils/growthTracking', () => ({ trackLandingCtaClick: click }));

import { PARTY3D_TEST, Party3dCard } from '../Party3dCard';

type W = { grq?: { push: (cb: (gr: unknown) => void) => void } };
let near: () => void;
let top = 1500;
const getFlag = vi.fn<(key: string) => string | null>();
const t = (k: string) => k;

beforeEach(() => {
  top = 1500;
  getFlag.mockReset().mockReturnValue('card');
  click.mockClear();
  vi.stubGlobal('IntersectionObserver', class {
    constructor(cb: (e: { isIntersecting: boolean }[]) => void) { near = () => act(() => cb([{ isIntersecting: true }])); }
    observe() {} unobserve() {} disconnect() {}
  });
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() => ({ top }) as DOMRect);
  (window as unknown as W).grq = { push: (cb) => cb({ getFlag }) };
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('the 3D games card on the home page', () => {
  it('asks only when somebody scrolls close, then shows the card to its half', () => {
    render(<Party3dCard lang="en" t={t} />);
    expect(getFlag).not.toHaveBeenCalled();
    near();
    expect(getFlag).toHaveBeenCalledExactlyOnceWith(PARTY3D_TEST);
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('/en/v2');
    fireEvent.click(link);
    expect(click).toHaveBeenCalledWith('home_party3d_card');
  });

  it.each(['control', null])('leaves the page as it is for %s', (v) => {
    getFlag.mockReturnValue(v);
    render(<Party3dCard lang="he" t={t} />);
    near();
    expect(getFlag).toHaveBeenCalled();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('counts nobody when the answer would come too late and push the page around', () => {
    top = 200;
    render(<Party3dCard lang="en" t={t} />);
    near();
    expect(getFlag).not.toHaveBeenCalled();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('is not offered where the games do not speak the language', () => {
    const { container } = render(<Party3dCard lang="es" t={t} />);
    expect(container.innerHTML).toBe('');
  });
});
