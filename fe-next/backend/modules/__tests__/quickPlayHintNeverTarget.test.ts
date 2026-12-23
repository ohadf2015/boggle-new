import { describe, expect, it } from 'vitest';
import { starterHintWord } from '@/lib/quickPlay/firstRoundAssist';
import { normalizeWordForLanguage } from '../wordValidator';
import { buildQuickRound } from '../quickPlayRound';

// Quick Play has no Russian rounds.
describe('Quick Play word hunt first-round hint', () => {
  it.each(['en', 'he', 'es', 'ja', 'sv'])('never names the target: %s', async (language) => {
    for (let i = 0; i < 40; i++) {
      const round = await buildQuickRound('word-hunt', language, `hint-${i}`);
      const hint = round.hintWord ?? starterHintWord(round.words, { mode: 'word-hunt', targetWord: round.targetWord });
      const fold = (w = '') => normalizeWordForLanguage(w, language as never).toLowerCase();
      expect(round.targetWord).toBeTruthy();
      expect(fold(hint)).not.toBe(fold(round.targetWord));
    }
  }, 60_000);
});
