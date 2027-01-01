import { MAX_PLAYERS_PER_ROOM } from '@/shared/constants/gameConstants';
import { TEACHER_PRO_PRICE_USD } from '@/lib/education/freeTierLimits';
import { TEACHER_PRO_TRIAL_DAYS } from '@/lib/education/pro/trialDays';

export type ComparisonRowDef = {
  featureKey: string;
  lexi: string;
  competitor: string;
};

export function buildComparisonRows(
  vs: Record<string, string>,
  defs: readonly ComparisonRowDef[],
): Array<[string, string, string]> {
  return defs.map(({ featureKey, lexi, competitor }) => [
    vs[featureKey] ?? featureKey,
    lexi,
    competitor,
  ]) as Array<[string, string, string]>;
}

// Wordle row defs (featureKey only identifiers; display values for en target)
export const WORDLE_ROW_DEFS: readonly ComparisonRowDef[] = [
  { featureKey: 'gamesPerDay', lexi: 'Unlimited', competitor: '1' },
  { featureKey: 'multiplayer', lexi: `Real-time, 2-${MAX_PLAYERS_PER_ROOM} players`, competitor: 'None' },
  { featureKey: 'gameType', lexi: 'Word-finding on grid', competitor: 'Letter guessing' },
  { featureKey: 'freeToPlay', lexi: 'Yes, with ads', competitor: 'Yes (subscription adds more)' },
  { featureKey: 'noDownload', lexi: 'Yes', competitor: 'Yes' },
  { featureKey: 'languages', lexi: '6 (EN, HE, SV, JA, ES, RU)', competitor: '1 (English)' },
  { featureKey: 'adventureMode', lexi: '70 levels, boss battles', competitor: 'None' },
  { featureKey: 'dailyChallenge', lexi: 'Yes + global leaderboard', competitor: 'Yes' },
  { featureKey: 'brainTraining', lexi: '4 drills', competitor: 'None' },
  { featureKey: 'streakSystem', lexi: 'Yes + streak freeze', competitor: 'Yes' },
  { featureKey: 'shareableResults', lexi: 'Share card + challenge link', competitor: 'Emoji grid only' },
  { featureKey: 'accountRequired', lexi: 'No', competitor: 'No (optional NYT)' },
];

// Freerice row defs (featureKey camelCase identifiers only; no English feature strings here)
export const FREERICE_ROW_DEFS: readonly ComparisonRowDef[] = [
  { featureKey: 'free', lexi: `Students ✓, teachers ${TEACHER_PRO_TRIAL_DAYS} days, then $${TEACHER_PRO_PRICE_USD}/mo`, competitor: '✓' },
  { featureKey: 'noStudentLogin', lexi: '✓ 6-character join code', competitor: 'See freerice.com' },
  { featureKey: 'coreFormat', lexi: 'Live word-formation games', competitor: 'Trivia quiz that raises rice' },
  { featureKey: 'liveWholeClassMultiplayer', lexi: `✓ Up to ${MAX_PLAYERS_PER_ROOM}`, competitor: 'Groups and competitions' },
  { featureKey: 'oneVOneDuels', lexi: '✓', competitor: 'Not mentioned' },
  { featureKey: 'teacherDashboard', lexi: '✓ Per-student + class-wide', competitor: 'Not mentioned on its site' },
  { featureKey: 'customWordLists', lexi: '✓', competitor: 'Plays from its own questions' },
  { featureKey: 'wordFormation', lexi: '✓ Boggle/Wheel/Anagram', competitor: 'Quiz questions' },
  { featureKey: 'fiveLanguages', lexi: '✓ EN/HE/SV/JA/ES/RU', competitor: 'Several quiz categories' },
  { featureKey: 'charitableDonation', lexi: '✗', competitor: '✓ Rice via World Food Programme' },
  { featureKey: 'bestFor', lexi: 'Whole-class review games', competitor: 'Quiz practice that raises rice for the UN World Food Programme' },
];
