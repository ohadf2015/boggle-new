import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SUBMIT_PATHS: Record<string, string> = {
  'word-hunt': 'backend/routes/dailyChallenge/wordHuntRoutes.ts',
  'word-wheel': 'backend/routes/dailyChallenge/wordWheelRoutes.ts',
  connections: 'app/api/connections/daily/score/processCompletion.ts',
};

describe('every daily score submit runs the pass check', () => {
  for (const [mode, file] of Object.entries(SUBMIT_PATHS)) {
    it(mode, () => {
      const src = readFileSync(join(process.cwd(), file), 'utf8');
      expect(src).toMatch(new RegExp(`scheduleDailyPassCheck\\([^)]*mode: '${mode}'`));
    });
  }
});

const RESULT_SCREENS: Record<string, string> = {
  'word-hunt': 'components/daily/WordHuntResultsContent.tsx',
  'word-wheel': 'components/daily/WordWheelResults.tsx',
  connections: 'components/connections/ConnectionsDailyResults.tsx',
};

describe('every daily results screen shows the rivals block', () => {
  for (const [mode, file] of Object.entries(RESULT_SCREENS)) {
    it(mode, () => {
      expect(readFileSync(join(process.cwd(), file), 'utf8')).toContain(`<DailyRivalsBlock justFinished="${mode}" />`);
    });
  }
});

describe('Word Tower is off the daily board, so its climb runs no pass check and shows no daily rivals', () => {
  const src = (f: string) => readFileSync(join(process.cwd(), f), 'utf8');
  it('the daily tower score route does not schedule a pass check', () => {
    expect(src('app/api/word-tower/daily/score/route.ts')).not.toContain('scheduleDailyPassCheck(');
  });
  it('the daily tower results do not show the daily rivals block', () => {
    expect(src('components/wordTowerV2/DailyTowerResults.tsx')).not.toContain('<DailyRivalsBlock');
  });
});

describe('the home board peek never forces a rebuild', () => {
  const src = (f: string) => readFileSync(join(process.cwd(), f), 'utf8');
  it('home asks for the cached board and the route honours it', () => {
    expect(src('components/home-preview/event/useEventBoard.ts')).toContain('cached=1');
    expect(src('app/api/daily/leaderboard/route.ts')).toContain("get('cached') === '1' ? null : you");
  });
});
