'use client';

import { createContext, useContext, useEffect } from 'react';

export interface Wheel3dView {
  /** This round is played on the 3D wheel. */
  on: boolean;
  /** The stage behind the wheel warms with the combo. */
  reportCombo: (combo: number) => void;
}

const OFF: Wheel3dView = { on: false, reportCombo: () => {} };
const Wheel3dContext = createContext<Wheel3dView>(OFF);

/** Only the daily round provides it: multiplayer, Quick Play and the how-to wheel stay as they are. */
export const Wheel3dProvider = Wheel3dContext.Provider;

export const useWheel3dView = (): Wheel3dView => useContext(Wheel3dContext);

export function useWheelHeat(combo: number): void {
  const { reportCombo } = useWheel3dView();
  useEffect(() => reportCombo(combo), [reportCombo, combo]);
}
