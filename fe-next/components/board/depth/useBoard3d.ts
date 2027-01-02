'use client';

import { useMemo } from 'react';
import { usePostHogFlag } from '@/hooks/usePostHogFlag';
import { roomGroup } from '@/lib/analytics/roomGroup';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { BOARD_3D_FLAG, roomArm } from '@/lib/board3d/decide';
import type { Board3dView } from './board3dContext';
import { useDepthRound } from './useDepthRound';

export interface UseBoard3dInput {
  /** Room code; empty for a solo board, which only the override can turn 3D. */
  gameCode: string;
  eligible: boolean;
  live: boolean;
}

/** Which board this Classic round plays on. */
export function useBoard3d({ gameCode, eligible, live }: UseBoard3dInput): Board3dView {
  const share = usePostHogFlag<string>(BOARD_3D_FLAG, 'off');
  const on = useDepthRound({
    param: 'board3d',
    roundKey: gameCode,
    arm: roomArm(gameCode, share),
    eligible,
    live,
    onRound: (round) => trackGrowthEvent('classic_board_round', { gameCode, group: roomGroup(gameCode), ...round }),
  });
  return useMemo(() => ({ on, live: on && live }), [on, live]);
}
