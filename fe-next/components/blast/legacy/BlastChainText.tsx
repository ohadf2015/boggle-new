'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AdaptiveMotion, AdaptiveAnimatePresence } from '@/components/motion/AdaptiveMotion';
import { getRandomChainEntrance } from './blastEffectVariations';

interface BlastChainTextProps {
  /** Current chain level (0 = none, 1+ = show text) */
  chainLevel: number;
  /** Translation function */
  t: (key: string) => string | undefined;
}

const TIERS = [
  null, // 0 - hidden
  { key: 'blast.chain.cascade', color: 'text-neo-yellow', glow: 'rgba(122,162,255,0.4)', scale: 0.85 },
  { key: 'blast.chain.double', color: 'text-neo-cyan', glow: 'rgba(0,255,255,0.4)', scale: 1.0 },
  { key: 'blast.chain.triple', color: 'text-neo-lime', glow: 'rgba(191,255,0,0.4)', scale: 1.2 },
  { key: 'blast.chain.mega', color: 'text-neo-pink', glow: 'rgba(255,20,147,0.4)', scale: 1.4 },
  { key: 'blast.chain.ultra', color: 'text-purple-400', glow: 'rgba(168,85,247,0.5)', scale: 1.6 },
] as const;

function getChainTier(chainLevel: number) {
  if (chainLevel < 1) return null;
  return TIERS[Math.min(chainLevel, 5)]!;
}

export default function BlastChainText({ chainLevel, t }: BlastChainTextProps) {
  const [visible, setVisible] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const entranceRef = useRef(getRandomChainEntrance());

  const tier = getChainTier(chainLevel);

  const dismiss = useCallback(() => setVisible(false), []);

  useEffect(() => {
    if (!tier) { setVisible(false); return; }
    entranceRef.current = getRandomChainEntrance();
    setVisible(true);
    setAnimKey(k => k + 1);
    const id = setTimeout(dismiss, 800);
    return () => clearTimeout(id);
  }, [chainLevel, tier, dismiss]);

  return (
    <div className="absolute inset-0 pointer-events-none z-40 flex items-center justify-center">
      <AdaptiveAnimatePresence mode="wait">
        {visible && tier && (
          <AdaptiveMotion.div
            key={animKey}
            initial={entranceRef.current.initial}
            animate={entranceRef.current.animate}
            exit={entranceRef.current.exit}
            transition={entranceRef.current.transition}
          >
            <span
              className={`${tier.color} font-neo-display font-black uppercase tracking-wider px-6 py-2 rounded-neo bg-black/60`}
              style={{
                fontSize: `${tier.scale * 2.5}rem`,
                textShadow: `0 2px 8px rgba(0,0,0,0.5), 0 0 20px ${tier.glow}`,
              }}
            >
              {t(tier.key)}
            </span>
          </AdaptiveMotion.div>
        )}
      </AdaptiveAnimatePresence>
    </div>
  );
}
