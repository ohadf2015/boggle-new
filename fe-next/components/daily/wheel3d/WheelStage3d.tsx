'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { BoardArena } from '@/components/board/depth/BoardArena';
import { Wheel3dProvider } from './wheel3dContext';
import styles from './wheel3d.module.css';

/** The wheel's combo tops out at five words in a row, so its stage warms sooner than the Classic one. */
const heatOf = (combo: number): 0 | 1 | 2 | 3 => (combo >= 5 ? 3 : combo >= 3 ? 2 : combo >= 2 ? 1 : 0);

/** The lit stage round a 3D daily round; nothing at all round today's wheel. */
export function WheelStage3d({ on, children }: { on: boolean; children: ReactNode }) {
  const [heat, setHeat] = useState<0 | 1 | 2 | 3>(0);
  const view = useMemo(() => ({ on: true, reportCombo: (combo: number) => setHeat(heatOf(combo)) }), []);
  if (!on) return <>{children}</>;
  return (
    <Wheel3dProvider value={view}>
      <BoardArena comboLevel={0} heat={heat} />
      <div className={styles.stage} data-heat={heat}>{children}</div>
    </Wheel3dProvider>
  );
}
