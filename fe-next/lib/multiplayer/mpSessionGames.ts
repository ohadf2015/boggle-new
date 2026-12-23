import { markPostGameCompleted } from '@/lib/auth/postGameCompleted';
import { trackGrowthEvent } from '@/utils/growthTracking';

/** Session-scoped MP game counter, written once per results screen. */
export const MP_SESSION_GAMES_KEY = 'boggle_mp_session_games';

/** MP games recorded this tab session. Read before a results screen records its own game. */
export function readMpSessionGames(): number {
  if (typeof window === 'undefined') return 0;
  try {
    return parseInt(sessionStorage.getItem(MP_SESSION_GAMES_KEY) || '0', 10) || 0;
  } catch {
    return 0;
  }
}

/** Counts one finished MP game. Not `game_completed`: trackGameEnd owns that, with the score. */
export function recordMpGame(mode: string): void {
  markPostGameCompleted();
  const mpSessionGame = readMpSessionGames() + 1;
  try {
    sessionStorage.setItem(MP_SESSION_GAMES_KEY, String(mpSessionGame));
  } catch {
    /* storage blocked */
  }
  trackGrowthEvent('mp_session_game', { mode, gameMode: mode, gameCode: undefined, isGuest: true, mpSessionGame });
}
