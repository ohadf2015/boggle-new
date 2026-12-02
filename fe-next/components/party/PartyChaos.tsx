'use client';

import { useEffect, useRef, useState } from 'react';
import { subscribeMascotEvents } from '@/lib/blast/mascotBus';
import { pickChaos, type Chaos } from '@/lib/mascot/partyChaos';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSoundEffects } from '@/contexts/SoundEffectsContext';
import { triggerHaptic } from '@/utils/hapticFeedback';
import styles from './partyChaos.module.css';

const SRC = {
  hop: ['/mascot/edu/party/duck.webp'],
  launch: ['/mascot/edu/party/rocket.webp'],
  splat: ['/mascot/edu/party/splat.webp'],
  stampede: ['/images/education/siege/grunt.webp', '/images/education/siege/brute.webp', '/images/education/siege/king.webp'],
} as const;
const LIFE_MS: Record<Chaos, number> = { hop: 1300, launch: 1500, splat: 1400, stampede: 2500 };

/** Rabbids-style slapstick over any game that reports to the mascot bus. Edges only, never takes a tap. */
export default function PartyChaos() {
  const reducedMotion = useReducedMotion();
  const { playPowerUpSound, playBoardShuffleSound, playErrorSound } = useSoundEffects();
  const [gag, setGag] = useState<{ kind: Chaos; key: number } | null>(null);
  const lastAt = useRef(0);

  useEffect(() => {
    if (reducedMotion) return undefined;
    return subscribeMascotEvents((event) => {
      const now = Date.now();
      const kind = pickChaos(event, lastAt.current, now);
      if (!kind) return;
      lastAt.current = now;
      setGag({ kind, key: now });
      if (kind === 'stampede') playBoardShuffleSound();
      else if (kind === 'launch') playPowerUpSound();
      else if (kind === 'splat') playErrorSound();
      triggerHaptic(kind === 'splat' ? 'warning' : 'light');
    });
  }, [reducedMotion, playPowerUpSound, playBoardShuffleSound, playErrorSound]);

  useEffect(() => {
    if (!gag) return undefined;
    const timer = setTimeout(() => setGag(null), LIFE_MS[gag.kind]);
    return () => clearTimeout(timer);
  }, [gag]);

  if (!gag) return null;
  return (
    <div key={gag.key} data-testid={`party-chaos-${gag.kind}`} className={styles.layer} aria-hidden="true">
      {SRC[gag.kind].map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={src} src={src} alt="" className={styles[gag.kind]} style={{ animationDelay: `${i * 0.22}s`, animationFillMode: 'both' }} />
      ))}
    </div>
  );
}
