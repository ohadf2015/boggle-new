import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

// Daily results parts with near-zero use over 60 days on production; removed, not folded.
const src = (f: string) => readFileSync(join(process.cwd(), f), 'utf8');
const SCREENS = [
  'components/daily/WordHuntResultsContent.tsx',
  'components/daily/WordWheelResults.tsx',
  'components/connections/ConnectionsDailyResults.tsx',
  'components/wordTowerV2/DailyTowerResults.tsx',
  'components/daily/results/NextQuestCta.tsx',
];
const GONE: Record<string, string> = {
  NextQuestMore: 'components/daily/results/NextQuestMore.tsx',
  RejectedWordAppeal: 'components/results/RejectedWordAppeal.tsx',
  SuggestWordCard: 'components/daily/SuggestWordCard.tsx',
  CatchUpSuggestion: 'components/daily/CatchUpSuggestion.tsx',
  WordWheelReplayCta: 'components/daily/WordWheelReplayCta.tsx',
  MpModeCrossPromo: 'components/daily/MpModeCrossPromo.tsx',
};

describe('daily results carry only parts people use', () => {
  for (const [name, file] of Object.entries(GONE)) {
    it(`${name} is gone`, () => {
      for (const f of SCREENS) expect(src(f)).not.toContain(name);
      expect(existsSync(join(process.cwd(), file))).toBe(false);
    });
  }

  it('the share rows keep Share only (no Copy, no Challenge)', () => {
    for (const f of ['components/daily/wheel/WheelShareRow.tsx', 'components/connections/BridgeShareRow.tsx', 'components/daily/results/ShareSection.tsx']) {
      expect(src(f)).not.toMatch(/share\.emojiCard\.copy|wordHunt\.results\.copyResult|mpUi\.results\.challenge/);
    }
  });

  it('daily results show no world-record chip', () => {
    expect(src('components/daily/results/DailyResultsHero.tsx')).toMatch(/<ResultsSocialSlot[^>]*worldRecord=\{false\}/);
  });
});
