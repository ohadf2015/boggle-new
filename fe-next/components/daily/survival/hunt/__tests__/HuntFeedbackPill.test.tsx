import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { HuntFeedbackPill } from '../HuntFeedbackPill';

describe('HuntFeedbackPill', () => {
  it('Given a message is showing, When the next word lands, Then the new result replaces it in the same frame', () => {
    const { rerender } = render(<HuntFeedbackPill seq={1} type="valid-word" message="+3 life" word="CAT" calm={false} />);
    expect(screen.getByTestId('hunt-feedback-pill')).toHaveTextContent('CAT');

    rerender(<HuntFeedbackPill seq={2} type="valid-word" message="+4 life" word="DOG" calm={false} />);
    const pills = screen.getAllByTestId('hunt-feedback-pill');
    expect(pills).toHaveLength(1);
    expect(pills[0]).toHaveTextContent('DOG');
  });

  it('Given no feedback, When rendered, Then the row stays empty', () => {
    render(<HuntFeedbackPill seq={0} type={null} message="" word={null} calm={false} />);
    expect(screen.queryByTestId('hunt-feedback-pill')).toBeNull();
  });

  it('Given a scored word and an unexplained rejection, Then each gets its own colour', () => {
    const toneOf = (type: 'valid-word' | 'invalid-word') => {
      const { unmount } = render(<HuntFeedbackPill seq={1} type={type} message="m" word="W" calm />);
      const cls = screen.getByTestId('hunt-feedback-pill').className;
      unmount();
      return cls;
    };
    expect(toneOf('valid-word')).not.toBe(toneOf('invalid-word'));
  });

  it('Given the hidden word is found, Then no small pill shows: the clue row and board carry the solve', () => {
    render(<HuntFeedbackPill seq={3} type="target-found" message="You Found It!" word="PLATE" calm={false} />);
    expect(screen.getByTestId('hunt-feedback-row')).toBeInTheDocument();
    expect(screen.queryByTestId('hunt-feedback-pill')).toBeNull();
  });

  it.each(['not-in-dictionary', 'not-on-board', 'duplicate', 'unavailable', 'too-short', 'too-long'] as const)(
    'Given a %s rejection the word stage already explains, Then the row stays empty so the reason shows once',
    (type) => {
      render(<HuntFeedbackPill seq={1} type={type} message="Not in our dictionary" word="EEA" calm />);
      expect(screen.getByTestId('hunt-feedback-row')).toBeInTheDocument();
      expect(screen.queryByTestId('hunt-feedback-pill')).toBeNull();
    },
  );

  it('Given a late verdict for a word the stage has moved past, Then the pill still shows it, left to the shared announcer', () => {
    render(<HuntFeedbackPill seq={1} type="not-in-dictionary" message="Not in our dictionary" word="SEA" late calm />);
    const pill = screen.getByTestId('hunt-feedback-pill');
    expect(pill).toHaveTextContent('SEA');
    expect(pill).not.toHaveAttribute('role');
  });

  it('Given a scored word, Then the pill is a live region', () => {
    render(<HuntFeedbackPill seq={2} type="valid-word" message="+3 life" word="CAT" calm />);
    expect(screen.getByTestId('hunt-feedback-pill')).toHaveAttribute('role', 'status');
  });

  it('Given a rejection nothing else announces (invalid-word), Then the pill still speaks it', () => {
    render(<HuntFeedbackPill seq={1} type="invalid-word" message="Not a word" word="QZX" calm />);
    expect(screen.getByTestId('hunt-feedback-pill')).toHaveAttribute('role', 'status');
  });
});
