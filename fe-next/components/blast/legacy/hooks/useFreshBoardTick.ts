import { useEffect, useRef, useState } from 'react';

/**
 * MP: counts each time a spent board (dead end or fully cleared) is replaced by
 * the server's fresh one, so the stage can drop the new board in and say so.
 */
export function useFreshBoardTick(enabled: boolean, boardSpent: boolean): number {
  const [tick, setTick] = useState(0);
  const wasSpentRef = useRef(boardSpent);
  useEffect(() => {
    if (enabled && wasSpentRef.current && !boardSpent) setTick(n => n + 1);
    wasSpentRef.current = boardSpent;
  }, [enabled, boardSpent]);
  return tick;
}
