import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, dir: 'ltr' }) }));

import { SoloSiege } from '../SoloSiege';

const WORDS = ['orbit', 'comet', 'planet', 'nebula'].map((word) => ({ word, meaning: `meaning of ${word}` }));

describe('SoloSiege', () => {
  afterEach(() => vi.useRealTimers());

  it('fires on the right word and marks a wrong one', () => {
    vi.useFakeTimers();
    render(<SoloSiege words={WORDS} />);
    fireEvent.click(screen.getByRole('button', { name: 'wordSiege.start' }));
    for (let i = 0; i < 5; i++) act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.queryByTestId("siege-battlefield")).not.toBeNull();
    const hp = () => screen.queryAllByTestId('siege-enemy').map((e) => e.querySelector<HTMLElement>('.bg-neo-red')!.style.transform).join();
    const before = hp();
    const answer = screen.getByTestId('siege-meaning').textContent!.replace('meaning of ', '');
    const wrong = screen.getAllByRole('button').find((b) => b.textContent !== answer)!;
    fireEvent.click(wrong);
    expect(wrong.className).toContain('bg-neo-pink');
    fireEvent.click(screen.getByRole('button', { name: answer }));
    expect(hp()).not.toBe(before);
  });
});
