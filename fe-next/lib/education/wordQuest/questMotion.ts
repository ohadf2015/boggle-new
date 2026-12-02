export const QUEST_EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';
export const QUEST_FLIGHT_MS = 180;

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

type Frame = { transform: string } | { opacity: number };

const round = (n: number) => Math.round(n * 1000) / 1000;

/** FLIP frames for a letter landing at `to` after leaving `from` (both measured on screen, so RTL mirrors itself). */
export function flightKeyframes(from: Box, to: Box, reduced: boolean): Frame[] {
  if (reduced) return [{ opacity: 0 }, { opacity: 1 }];
  const dx = round(from.left + from.width / 2 - (to.left + to.width / 2));
  const dy = round(from.top + from.height / 2 - (to.top + to.height / 2));
  const sx = round(from.width / to.width);
  const sy = round(from.height / to.height);
  return [{ transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` }, { transform: 'none' }];
}
