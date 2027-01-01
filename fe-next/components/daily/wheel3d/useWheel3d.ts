'use client';

import { usePostHogFlag } from '@/hooks/usePostHogFlag';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { WHEEL_3D_FLAG, playerArm } from '@/lib/board3d/decide';
import { useDepthRound } from '@/components/board/depth/useDepthRound';

export interface UseWheel3dInput {
  /** The browser's guest id, signed in or not: the same side every day. */
  playerKey: string | null;
  /** Practice is not compared; only the address can turn it 3D. */
  practice: boolean;
  puzzleDate: string;
  live: boolean;
}

/** Whether this daily round is played on the 3D wheel. */
export function useWheel3d({ playerKey, practice, puzzleDate, live }: UseWheel3dInput): boolean {
  const share = usePostHogFlag<string>(WHEEL_3D_FLAG, 'off');
  return useDepthRound({
    param: 'wheel3d',
    roundKey: puzzleDate,
    arm: practice ? null : playerArm(playerKey ?? '', share),
    eligible: true,
    live,
    onRound: (round) => trackGrowthEvent('word_wheel_board_round', { puzzleDate, ...round }),
  });
}
