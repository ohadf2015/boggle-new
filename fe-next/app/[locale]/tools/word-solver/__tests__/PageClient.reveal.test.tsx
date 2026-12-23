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

const scrollIntoView = vi.fn();
let regionTop = 0;
const region = () => screen.getByTestId('solver-results');
const letterBox = () => screen.getByRole('textbox');
const type = (value: string) => fireEvent.change(letterBox(), { target: { value } });
const enter = (init = {}) => fireEvent.keyDown(letterBox(), { key: 'Enter', ...init });
const answer = (i: number, words: string[]) =>
  act(async () => { page.answers[i]({ words, total: words.length, capped: false }); });

describe('word solver brings the results into view', () => {
  beforeEach(() => {
    Object.assign(page, { locale: 'en', answers: [], reduced: false });
    regionTop = 700;
    window.innerHeight = 640;
    scrollIntoView.mockClear();
    Element.prototype.scrollIntoView = scrollIntoView;
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => new DOMRect(0, regionTop, 300, 320));
  });
  afterEach(() => vi.restoreAllMocks());

  it('scrolls to an answer below the fold and moves focus to it, not on load or before the answer', async () => {
    render(<WordSolverPageClient />);
    type('stare');
    letterBox().focus();
    enter();
    expect(scrollIntoView).not.toHaveBeenCalled();

    await answer(0, ['stare', 'tears']);
    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ block: 'nearest', behavior: 'smooth' });
    expect(scrollIntoView.mock.contexts[0]).toBe(region());
    expect(region()).toHaveFocus();
    expect(region()).toHaveAccessibleName('Words Found');
    expect(screen.getByRole('status')).toHaveTextContent('2 words found');
  });

  it('does the same for the button and for an empty answer', async () => {
    render(<WordSolverPageClient />);
    type('qx');
    fireEvent.click(screen.getByRole('button', { name: 'Find Words' }));
    await answer(0, []);
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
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
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', behavior: 'auto' });
  });

  it('leaves page and focus alone when the results are on screen', async () => {
    regionTop = 200;
    render(<WordSolverPageClient />);
    type('stare');
    letterBox().focus();
    enter();
    await answer(0, ['stare']);
    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(letterBox()).toHaveFocus();
  });

  it('leaves page and focus alone while the visitor is typing the next letters', async () => {
    render(<WordSolverPageClient />);
    type('stare');
    letterBox().focus();
    enter();
    type('stares');
    await answer(0, ['stare']);
    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(letterBox()).toHaveFocus();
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
    expect(scrollIntoView).toHaveBeenCalledTimes(2);

    enter();
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    await answer(3, ['cat']);
    expect(screen.queryByTestId('solver-results')).toBeNull();
    expect(scrollIntoView).toHaveBeenCalledTimes(2);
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
