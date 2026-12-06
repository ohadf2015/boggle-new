import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import WordListEditor from '../WordListEditor';
import { LanguageProvider } from '@/contexts/LanguageContext';
import type { VocabularyWord } from '@/lib/supabase/education';

vi.mock('@/hooks/useWordIntegration', () => ({
  useWordIntegration: () => ({ checkWordIntegration: vi.fn((word: string) => ({ word, canIntegrate: true })) }),
}));

const words: VocabularyWord[] = [
  { word: 'apple', definition: '', canIntegrate: true },
  { word: 'banana', definition: '', canIntegrate: true },
  { word: 'kiwi', definition: '', canIntegrate: true },
];

const setup = (list = words) => {
  const onWordsChange = vi.fn();
  render(
    <LanguageProvider>
      <WordListEditor words={list} onWordsChange={onWordsChange} language="en" />
    </LanguageProvider>,
  );
  return onWordsChange;
};

describe('WordListEditor clear all', () => {
  it('Given a list, When the teacher taps clear all once, Then nothing is removed yet and the button asks to confirm', async () => {
    const onWordsChange = setup();
    await userEvent.click(screen.getByTestId('word-list-clear-all'));
    expect(onWordsChange).not.toHaveBeenCalled();
    expect(screen.getByTestId('word-list-clear-all')).toHaveAttribute('data-confirming', 'true');
    expect(screen.getByTestId('word-list-clear-all')).toHaveTextContent('3');
  });

  it('Given the confirm state, When tapped again, Then the whole list is emptied in one change', async () => {
    const onWordsChange = setup();
    await userEvent.click(screen.getByTestId('word-list-clear-all'));
    await userEvent.click(screen.getByTestId('word-list-clear-all'));
    expect(onWordsChange).toHaveBeenCalledTimes(1);
    expect(onWordsChange).toHaveBeenCalledWith([]);
  });

  it('Given a single word, Then there is no clear-all (the row X is enough)', () => {
    setup([words[0]]);
    expect(screen.queryByTestId('word-list-clear-all')).toBeNull();
  });
});
