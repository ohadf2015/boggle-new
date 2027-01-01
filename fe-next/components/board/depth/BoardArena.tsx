import { memo, type CSSProperties } from 'react';
import { useDevicePerformance } from '@/hooks/useDevicePerformance';
import { boardHeat } from '@/lib/board3d/decide';
import styles from './depth.module.css';

const FAR = [
  { c: '#ff1493', top: '15%', left: '5%' },
  { c: '#00e5ff', top: '13%', left: '88%' },
  { c: '#bfff00', top: '86%', left: '84%' },
  { c: '#ffb21e', top: '88%', left: '9%' },
];

/** The lit stage a 3D round (Classic, daily Word Wheel) is played on. CSS only: nothing to download, nothing to fail. */
export const BoardArena = memo(function BoardArena({ comboLevel, heat = boardHeat(comboLevel) }: { comboLevel: number; heat?: 0 | 1 | 2 | 3 }) {
  // Watches real frames from the first round on: a phone that struggles loses the moving scenery now and the 3D board next round.
  const still = useDevicePerformance().isLowEnd;
  return (
    <div data-arena="" data-testid="board-arena" data-heat={heat} data-still={still ? '' : undefined} aria-hidden="true" className={styles.arena}>
      <span className={styles.hot} />
      <span className={styles.beams} />
      <span className={styles.spot} />
      <span className={styles.floor} />
      {FAR.map(({ c, ...at }) => (
        <i key={c} className={styles.far} style={{ ...at, ['--c' as string]: c } as CSSProperties} />
      ))}
    </div>
  );
});
