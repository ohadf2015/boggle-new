import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { getLetterFeedback } from '@/utils/wordHuntFeedback';
import { SurvivalClueBoxes } from '../SurvivalClueBoxes';
import type { AccumulatedClue, TargetAttempt } from '../types';

vi.mock('framer-motion', () => ({
  m: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial, animate, exit, transition, whileHover, whileTap, ...domProps } = props;
      return <div {...domProps}>{children}</div>;
    },
  },
  AnimatePresence: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));

const TARGET = 'POSTER';
const att = (word: string, isDiscovery = word.length !== TARGET.length): TargetAttempt => ({ word, feedback: getLetterFeedback(word, TARGET, 'en'), timestamp: 1, isDiscovery });

function renderBoxes(words: string[], extra: Partial<React.ComponentProps<typeof SurvivalClueBoxes>> = {}) {
  const attempts = words.map((w) => att(w));
  return render(
    <SurvivalClueBoxes
      currentHint={{ level: 0, hint: '_ _ _ _ _ _', revealed: 0, unlockCost: 0 }}
      targetWord={TARGET}
      attempts={attempts}
      accumulatedClues={new Map<number, AccumulatedClue>()}
      revealedLetters={new Set<number>()}
      latestAttemptFeedback={null}
      showFeedbackOverlay={false}
      isClueGaining={false}
      skipAnimations
      gameDir="ltr"
      explainRules
      language="en"
      t={(k: string) => k}
      {...extra}
    />,
  );
}

const wrongSpot = () => {
  const list = screen.queryByTestId('wrong-spot-letters');
  return list ? within(list).queryAllByTestId('wrong-spot-letter').map((n) => n.textContent) : [];
};

describe('SurvivalClueBoxes reads one clue board', () => {
  it('Given P,O,S,T found, When LOT is found, Then O and T are not listed as wrong-spot again', () => {
    renderBoxes(['POST', 'LOT']);
    expect(wrongSpot()).toEqual([]);
    expect(screen.getByTestId('clue-box-1').textContent).toBe('O');
  });

  it('Given a letter seen out of place twice, Then it is listed once', () => {
    renderBoxes(['TAP', 'ATE']);
    expect(wrongSpot()).toEqual(['E', 'P', 'T']);
  });

  it('Given a hint opened a slot, Then that letter is not still listed as wrong-spot', () => {
    renderBoxes(['TOP'], { revealedLetters: new Set([3]) });
    expect(wrongSpot()).toEqual(['P']);
    expect(screen.getByTestId('clue-box-3').dataset.state).toBe('green');
  });

  it('Given the latest word repeats a placed letter elsewhere, Then its flash marks it as already placed, not wrong-spot', () => {
    const attempts = [att('POST'), att('TOP')];
    renderBoxes([], { attempts, latestAttemptFeedback: attempts[1].feedback, showFeedbackOverlay: true });
    expect(screen.getByTestId('fb-box-0').dataset.tone).toBe('placed');
    expect(screen.getByTestId('clue-caption').textContent).toBe('wordHunt.survival.clueCaption.nothingNew');
  });

  it('Given a word longer than the hidden word, Then its flash shows which letters are in it but no positions', () => {
    const attempts = [att('POSTERS', true)];
    renderBoxes([], { attempts, latestAttemptFeedback: attempts[0].feedback, showFeedbackOverlay: true });
    const tones = TARGET.split('').map((_, i) => screen.getByTestId(`fb-box-${i}`).dataset.tone);
    expect(tones).not.toContain('green');
  });

  it('Given a hidden target (multiplayer) and letters the server found on the board, Then they are listed once and mark no slot', () => {
    renderBoxes([], { targetWord: '??????', presentLetters: ['e', 'R', 'E'] });
    expect(wrongSpot()).toEqual(['E', 'R']);
    expect(screen.getByTestId('clue-box-0').dataset.state).toBe('unknown');
  });

  it('Given a stray yellow in the clue map, Then the panel ignores it (only the board decides yellows)', () => {
    renderBoxes([], { accumulatedClues: new Map([[2, { letter: 'Z', type: 'yellow' }]]) as never });
    expect(screen.getByTestId('clue-box-2').dataset.state).toBe('unknown');
  });

  it('shows no emoji in the clue panel', () => {
    const { container } = renderBoxes(['TOP'], { matchesTargetLength: true });
    expect(container.textContent).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});
