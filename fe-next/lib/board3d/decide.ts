/** Master switch in PostHog: 'off' (or no flag) | 'half' of the rooms | 'all' of them. Changes without a build. */
export const BOARD_3D_FLAG = 'classic-board-3d';

export type Board3dShare = 'off' | 'half' | 'all';
export type BoardArm = '3d' | 'flat';

export interface Board3dInput {
  share: string | boolean;
  gameCode: string;
  /** A live Classic round outside the classroom. */
  eligible: boolean;
  weak: boolean;
  reduced: boolean;
  /** `?board3d=1` / `?board3d=0` in the address, for checking a release by eye. */
  override: boolean | null;
}

export interface Board3dDecision {
  /** The room's side of the comparison, whatever this phone can show; null = not in it. */
  arm: BoardArm | null;
  shown: BoardArm;
  why: 'arm' | 'off' | 'mode' | 'weak' | 'motion' | 'override';
}

/** The split is by room, so everyone at the table plays on the same side of it, round after round. */
export function roomArm(gameCode: string, share: string | boolean): BoardArm | null {
  if (!gameCode || (share !== 'half' && share !== 'all')) return null;
  if (share === 'all') return '3d';
  let h = 0x811c9dc5;
  for (const ch of `board3d:${gameCode.toUpperCase()}`) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193);
  h ^= h >>> 15;
  return (h & 1) === 0 ? '3d' : 'flat';
}

export function decideBoard3d({ share, gameCode, eligible, weak, reduced, override }: Board3dInput): Board3dDecision {
  if (!eligible) return { arm: null, shown: 'flat', why: 'mode' };
  const arm = roomArm(gameCode, share);
  if (override === false) return { arm, shown: 'flat', why: 'override' };
  if (!override && arm !== '3d') return { arm, shown: 'flat', why: arm ? 'arm' : 'off' };
  if (reduced) return { arm, shown: 'flat', why: 'motion' };
  if (override) return { arm, shown: '3d', why: 'override' };
  if (weak) return { arm, shown: 'flat', why: 'weak' };
  return { arm, shown: '3d', why: 'arm' };
}

/** 0 calm … 3 blazing: what the arena and the tray glow by. */
export function boardHeat(comboLevel: number): 0 | 1 | 2 | 3 {
  if (comboLevel >= 6) return 3;
  if (comboLevel >= 4) return 2;
  return comboLevel >= 2 ? 1 : 0;
}
