/** The coach is given the target's length, never the word, so real boards are solved here to prove the two never meet. */
import { vi, describe, it, expect } from 'vitest';

vi.mock('../../modules/gameStateManager', () => ({ getLeaderboard: vi.fn(() => []) }));

import { ensureLanguageLoaded } from '../../dictionary';
import { findWordsForBots } from '../../modules/boggleSolver';
import { loadCommonWords } from '@/lib/adventure/play/commonWords';
import { pickCoachExampleWord } from '@/lib/ftue/mpStuckCoach';
import { wordHuntMode } from '../wordHunt';

const ROUNDS = 25;

describe('word hunt coach', () => {
  it.each(['en', 'he', 'es', 'ja', 'ru', 'sv'])('never names the hidden target: %s', async (language) => {
    await ensureLanguageLoaded(language);
    const everyday = new Set(await loadCommonWords(language));
    let offered = 0;
    for (let i = 0; i < ROUNDS; i++) {
      const game = {} as any;
      const { letterGrid } = await wordHuntMode.initRound!({
        game, gameCode: 'T', language, letterGrid: [], gridRows: 5, gridCols: 5, playerUsernames: ['ann'], vocabToEmbed: [], classroomGame: null,
      } as any);
      if (!game.wordHuntState) continue;
      const words = findWordsForBots(letterGrid as any, language, { minLength: 3, maxLength: 10 });
      const common = [...words.easy, ...words.medium, ...words.hard].filter((w) => everyday.has(w.toLowerCase()));
      const { wordHuntTargetLength } = wordHuntMode.payloadFields!(game, { resume: false } as any) as { wordHuntTargetLength: number };
      const word = pickCoachExampleWord({ ...words, common }, wordHuntTargetLength);
      if (word) offered++;
      expect(word?.toLowerCase()).not.toBe(game.wordHuntState.targetWord.toLowerCase());
    }
    expect(offered).toBeGreaterThan(0);
  }, 60_000);
});
