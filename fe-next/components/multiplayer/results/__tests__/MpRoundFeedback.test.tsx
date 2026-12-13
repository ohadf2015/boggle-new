// @vitest-environment happy-dom
import { render } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

const gameFeedback = vi.fn();
vi.mock('@/components/feedback/GameFeedback', () => ({
  GameFeedback: (props: Record<string, unknown>) => {
    gameFeedback(props);
    return null;
  },
}));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'he' }) }));

import { MpRoundFeedback } from '../MpRoundFeedback';

beforeEach(() => gameFeedback.mockClear());

describe('MpRoundFeedback', () => {
  it('does not ask on the first multiplayer game of a visit', () => {
    render(<MpRoundFeedback mode="blast" gameCode="ABCD" sessionGame={1} />);
    expect(gameFeedback).toHaveBeenCalledWith(expect.objectContaining({ eligible: false }));
  });

  it('asks from the second game on, tagged as an MP round in this room', () => {
    render(<MpRoundFeedback mode="blast" gameCode="ABCD" sessionGame={2} />);
    expect(gameFeedback).toHaveBeenCalledWith(expect.objectContaining({
      surface: 'mp_round', eligible: true, gameMode: 'blast', language: 'he', throttleKey: 'ABCD',
    }));
  });
});
