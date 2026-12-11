import type { RivalScore } from '@/components/daily/wheel/useWheelRivals';
import type { Avatar } from '@/shared/types/game';

interface RoomRow {
  username: string;
  score: number;
  avatar?: Avatar;
}

/**
 * The room's live leaderboard as the solo wheel's rivals (lowest score first, like the daily board),
 * without the player. Fog of war hides every opponent score, so it yields none while fogged.
 */
export function leaderboardToWheelRivals(
  leaderboard: readonly RoomRow[] | null | undefined,
  username: string,
  fogged: boolean,
): RivalScore[] {
  if (fogged || !leaderboard) return [];
  return leaderboard
    .filter(p => p.username !== username)
    .map(p => ({
      name: p.username,
      score: p.score,
      avatarImage: p.avatar?.avatarImage ?? null,
      customAvatar: p.avatar?.customAvatar ?? null,
      playerId: p.username,
      guestFingerprint: null,
    }))
    .sort((a, b) => a.score - b.score);
}
