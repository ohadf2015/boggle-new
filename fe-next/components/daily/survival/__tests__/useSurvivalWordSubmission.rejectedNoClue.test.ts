// @vitest-environment happy-dom
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import type { LetterGrid } from '@/types';

vi.mock('@/utils/clientWordValidator', () => ({
  isWordOnBoard: vi.fn(() => true),
  normalizeWord: (w: string) => w.toUpperCase(),
}));
vi.mock('@/hooks/useDictionaryCache', () => ({
  hasWordInMemoryCache: () => null,
  prewarmDictionary: () => Promise.resolve(),
}));
vi.mock('@/utils/invalidWordTracker', () => ({ recordNotOnBoard: vi.fn(), recordNotInDictionary: vi.fn() }));

import { useSurvivalWordSubmission } from '../useSurvivalWordSubmission';

const grid = [['H', 'O', 'U', 'S', 'E']] as unknown as LetterGrid;
const timeout = () => ({ set: vi.fn(), clear: vi.fn() }) as never;

function setup() {
  const dispatch = vi.fn();
  const clueActions = { updateCluesFromFeedback: vi.fn(), updateCluesFromDiscovery: vi.fn(() => 0), triggerClueGainAnimation: vi.fn() };
  const hook = renderHook(() =>
    useSurvivalWordSubmission({
      grid,
      language: 'en',
      targetWord: 'PLANET',
      t: (key: string) => key,
      isGameOver: false,
      attempts: [],
      discoveredWords: [],
      lifePoints: 50,
      dispatch,
      showToast: vi.fn(),
      playWordAcceptedSound: vi.fn(),
      playWordRejectedSound: vi.fn(),
      clueActions,
      feedbackTimeout: timeout(),
      lifeAnimationTimeout: timeout(),
      handleGameOverRef: { current: null },
    }),
  );
  return { ...hook, dispatch, clueActions };
}

const answer = (body: unknown, status = 200) => {
  global.fetch = vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;
};
const attemptAdded = (dispatch: ReturnType<typeof vi.fn>) =>
  dispatch.mock.calls.some(([a]) => a?.type === 'ADD_ATTEMPT');

describe('word hunt: a short word gives letter clues only once it is accepted', () => {
  beforeEach(() => vi.clearAllMocks());

  it('given a not-a-word answer, then no letter clue is recorded', async () => {
    answer({ isValid: false, source: 'unknown' });
    const { result, dispatch, clueActions } = setup();
    act(() => result.current.handleWordSubmit('USE'));
    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 50));
    expect(attemptAdded(dispatch)).toBe(false);
    expect(clueActions.updateCluesFromFeedback).not.toHaveBeenCalled();
  });

  it('given the dictionary cannot answer, then no letter clue is recorded', async () => {
    answer({ error: 'down' }, 503);
    const { result, dispatch, clueActions } = setup();
    act(() => result.current.handleWordSubmit('USE'));
    await new Promise((r) => setTimeout(r, 50));
    expect(attemptAdded(dispatch)).toBe(false);
    expect(clueActions.updateCluesFromFeedback).not.toHaveBeenCalled();
  });

  it('given an accepted word, then its letter clues are recorded', async () => {
    answer({ isValid: true, source: 'dictionary' });
    const { result, dispatch, clueActions } = setup();
    act(() => result.current.handleWordSubmit('USE'));
    await waitFor(() => expect(attemptAdded(dispatch)).toBe(true));
    expect(clueActions.updateCluesFromFeedback).toHaveBeenCalled();
  });
});
