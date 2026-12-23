import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';

const page = vi.hoisted(() => ({ locale: 'en', answers: [] as Array<(v: unknown) => void>, reduced: false }));
vi.mock('next/navigation', () => ({ useParams: () => ({ locale: page.locale }) }));
vi.mock('@/components/ads', () => ({ InlineBannerAd: () => null }));
vi.mock('@/components/AutoHideHeader', () => ({ AutoHideHeader: () => null }));
vi.mock('@/components/board/usePrefersReducedMotion', () => ({ usePrefersReducedMotion: () => page.reduced }));
vi.mock('../wordList', async (orig) => ({
  ...(await orig<typeof import('../wordList')>()),
  findWordsApi: vi.fn(() => new Promise((resolve) => { page.answers.push(resolve); })),
}));

import WordSolverPageClient from '../PageClient';

const scrollBy = vi.fn();
const FIRST_WORDS = 130;
let regionTop = 0;
let clock = 0;
const region = () => screen.getByTestId('solver-results');
const letterBox = () => screen.getByRole('textbox');
const type = (value: string) => fireEvent.input(letterBox(), { target: { value } });
const enter = (init = {}) => fireEvent.keyDown(letterBox(), { key: 'Enter', ...init });
const answer = (i: number, words: string[]) =>
  act(async () => { page.answers[i]({ words, total: words.length, capped: false }); });

describe('word solver brings the results into view', () => {
  beforeEach(() => {
    Object.assign(page, { locale: 'en', answers: [], reduced: false });
    regionTop = 700;
    clock = 5000;
    vi.spyOn(performance, 'now').mockImplementation(() => clock);
    window.innerHeight = 640;
    scrollBy.mockClear();
    vi.stubGlobal('scrollBy', scrollBy);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => new DOMRect(0, regionTop, 300, 320));
  });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it('scrolls to an answer below the fold and moves focus to it, not on load or before the answer', async () => {
    render(<WordSolverPageClient />);
    type('stare');
    letterBox().focus();
    enter();
    expect(scrollBy).not.toHaveBeenCalled();

    await answer(0, ['stare', 'tears']);
    expect(scrollBy).toHaveBeenCalledExactlyOnceWith({ top: 700 + FIRST_WORDS - 640, behavior: 'smooth' });
    expect(region()).toHaveFocus();
    expect(region()).toHaveAccessibleName('Words Found');
    expect(screen.getByRole('status')).toHaveTextContent('2 words found');
  });

  it('does the same for the button and for an empty answer', async () => {
    render(<WordSolverPageClient />);
    type('qx');
    fireEvent.click(screen.getByRole('button', { name: 'Find Words' }));
    await answer(0, []);
    expect(scrollBy).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).not.toBeEmptyDOMElement();
  });

  it('keeps the button focusable while searching, and ignores a second press', () => {
    render(<WordSolverPageClient />);
    type('stare');
    const button = screen.getByRole('button', { name: 'Find Words' });
    fireEvent.click(button);
    expect(button).toBeEnabled();
    expect(button).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(button);
    expect(page.answers).toHaveLength(1);
  });

  it('jumps instead of gliding with reduced motion', async () => {
    page.reduced = true;
    render(<WordSolverPageClient />);
    type('stare');
    enter();
    await answer(0, ['stare']);
    expect(scrollBy).toHaveBeenCalledWith({ top: 190, behavior: 'auto' });
  });

  it('leaves page and focus alone when the results are on screen', async () => {
    regionTop = 200;
    render(<WordSolverPageClient />);
    type('stare');
    letterBox().focus();
    enter();
    await answer(0, ['stare']);
    expect(scrollBy).not.toHaveBeenCalled();
    expect(letterBox()).toHaveFocus();
  });

  it('leaves page and focus alone while the visitor is typing the next letters', async () => {
    render(<WordSolverPageClient />);
    type('stare');
    letterBox().focus();
    enter();
    type('stares');
    await answer(0, ['stare']);
    expect(scrollBy).not.toHaveBeenCalled();
    expect(letterBox()).toHaveFocus();
  });

  it.each<[string, () => void]>([
    ['wheel', () => fireEvent.wheel(document.body)],
    ['swipe', () => fireEvent.touchMove(document.body)],
    ['tap on the letters box', () => fireEvent.pointerDown(letterBox())],
    ['key', () => fireEvent.keyDown(document.body, { key: 'PageDown' })],
    ['focus change', () => screen.getByRole('button', { name: 'Clear' }).focus()],
    ['scrollbar', () => { clock += 1500; fireEvent.scroll(document); }],
  ])('leaves page and focus alone after a %s during the search', async (_name, act_) => {
    render(<WordSolverPageClient />);
    type('stare');
    letterBox().focus();
    enter();
    act_();
    const focused = document.activeElement;
    await answer(0, ['stare']);
    expect(scrollBy).not.toHaveBeenCalled();
    expect(focused).toHaveFocus();
  });

  it('does not take its own glide, or a second press of the button, for the visitor', async () => {
    render(<WordSolverPageClient />);
    type('stare');
    enter();
    await answer(0, ['stare']);
    clock += 1500;
    const button = screen.getByRole('button', { name: 'Find Words' });
    fireEvent.click(button);
    clock += 300;
    fireEvent.scroll(document);
    fireEvent.pointerDown(button);
    fireEvent.click(button);
    await answer(1, ['stare']);
    expect(scrollBy).toHaveBeenCalledTimes(2);
  });

  it('starts a second answer at its top, and drops an answer that a newer search or Clear overtook', async () => {
    render(<WordSolverPageClient />);
    type('stare');
    enter();
    await answer(0, ['stare']);
    region().scrollTop = 250;

    type('ab');
    enter();
    type('cat');
    enter();
    await answer(2, ['cat']);
    await answer(1, ['ab']);
    expect(region()).toHaveTextContent('cat');
    expect(region().scrollTop).toBe(0);
    expect(scrollBy).toHaveBeenCalledTimes(2);

    enter();
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    await answer(3, ['cat']);
    expect(screen.queryByTestId('solver-results')).toBeNull();
    expect(scrollBy).toHaveBeenCalledTimes(2);
  });

  it('does not search on the Enter that confirms a Japanese conversion', () => {
    page.locale = 'ja';
    render(<WordSolverPageClient />);
    type('さくら');
    enter({ isComposing: true });
    enter({ keyCode: 229 });
    expect(page.answers).toHaveLength(0);
    enter();
    expect(page.answers).toHaveLength(1);
  });
});
