'use client';

import { memo, useEffect, useRef } from 'react';
import { useDevicePerformance } from '@/hooks/useDevicePerformance';
import { fireConfetti } from '@/utils/confettiUtils';

interface InlineConfettiProps {
  /** Size of the explosion area */
  size?: 'sm' | 'md' | 'lg';
  /** Duration in ms */
  duration?: number;
  /** Number of particles */
  particleCount?: number;
  /** Custom colors (defaults to neo-brutalist palette) */
  colors?: string[];
  /** Callback when explosion completes */
  onComplete?: () => void;
}

const NEO_COLORS = ['#BFFF00', '#FF1493', '#00FFFF', '#8B5CF6', '#FFFFFF'];

const SIZE_CONFIG = {
  sm: { spread: 50, startVelocity: 25, particleCount: 20 },
  md: { spread: 70, startVelocity: 35, particleCount: 40 },
  lg: { spread: 90, startVelocity: 45, particleCount: 60 },
} as const;

export const InlineConfetti = memo(function InlineConfetti({
  size = 'md',
  duration = 2200,
  particleCount,
  colors = NEO_COLORS,
  onComplete,
}: InlineConfettiProps) {
  const { isLowEnd, prefersReducedMotion } = useDevicePerformance();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const disabled = isLowEnd || prefersReducedMotion;

  useEffect(() => {
    if (disabled) return;
    const rect = anchorRef.current?.getBoundingClientRect();
    const config = SIZE_CONFIG[size];
    fireConfetti({
      particleCount: particleCount ?? config.particleCount,
      spread: config.spread,
      startVelocity: config.startVelocity,
      colors,
      origin: rect
        ? {
            x: (rect.left + rect.width / 2) / window.innerWidth,
            y: (rect.top + rect.height / 2) / window.innerHeight,
          }
        : undefined,
    });
    const timer = setTimeout(() => onCompleteRef.current?.(), duration);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one burst per mount
  }, []);

  return disabled ? null : <span ref={anchorRef} aria-hidden className="pointer-events-none" />;
});

export default InlineConfetti;
