import React from 'react';
import { render, screen } from '@testing-library/react';
import { HuntHintSlots } from '../HuntHintSlots';

const t = (key: string) => (key === 'wordHunt.survival.category' ? 'Category: {category}' : key);

describe('HuntHintSlots', () => {
  it('Given both hints, Then the category reads as a sticker and the example hides the word', () => {
    render(<HuntHintSlots showCategory category="Animals" showExample exampleSentence="The Tiger sleeps" targetWord="tiger" t={t} />);
    expect(screen.getByTestId('hunt-hint-category').textContent).toBe('Category: Animals');
    expect(screen.getByTestId('hunt-hint-example').textContent).toContain('The ____ sleeps');
  });

  it('Given only the category on a phone, Then the empty example slot reserves nothing there', () => {
    render(<HuntHintSlots showCategory category="Animals" showExample={false} exampleSentence="" targetWord="tiger" t={t} />);
    expect(screen.getByTestId('wordhunt-example-slot').className).not.toMatch(/(^|\s)min-h-/);
  });
});
