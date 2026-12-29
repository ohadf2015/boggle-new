'use client';

import { memo } from 'react';
import { AdaptiveMotion } from '@/components/motion/AdaptiveMotion';
import { cn } from '@/lib/utils';
import { useDevicePerformance } from '@/hooks/useDevicePerformance';

/**
 * NeoSkeleton - Animated loading placeholder with neo-brutalist styling
 *
 * Features:
 * - Smooth shimmer animation using Framer Motion
 * - Performance-adaptive (simplified on low-end devices)
 * - Neo-brutalist styling with hard shadows and chunky borders
 * - Multiple shape presets
 */

interface NeoSkeletonProps {
  /** Width of the skeleton (CSS value or number for pixels) */
  width?: string | number;
  /** Height of the skeleton (CSS value or number for pixels) */
  height?: string | number;
  /** Shape variant */
  variant?: 'default' | 'circular' | 'text' | 'tile';
  /** Show neo-brutalist border and shadow */
  bordered?: boolean;
  /** Additional className */
  className?: string;
}

export const NeoSkeleton = memo(function NeoSkeleton({
  width = '100%',
  height = 20,
  variant = 'default',
  bordered = false,
  className,
}: NeoSkeletonProps) {
  const { prefersReducedMotion, isLowEnd } = useDevicePerformance();

  const style = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
  };

  const variantClasses = {
    default: 'rounded-neo',
    circular: 'rounded-full',
    text: 'rounded-sm',
    tile: 'rounded-neo',
  };

  const baseClasses = cn(
    'bg-neo-navy-light relative overflow-hidden',
    variantClasses[variant],
    bordered && 'border-2 border-neo-black/30 shadow-hard-sm',
    className
  );

  // Static skeleton for reduced motion or low-end devices
  if (prefersReducedMotion || isLowEnd) {
    return (
      <div
        className={baseClasses}
        style={style}
        role="status"
        aria-label="Loading"
        aria-busy="true"
      />
    );
  }

  return (
    <div
      className={baseClasses}
      style={style}
      role="status"
      aria-label="Loading"
      aria-busy="true"
    >
      <AdaptiveMotion.div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(90deg, transparent 0%, rgba(255, 203, 61, 0.08) 50%, transparent 100%)`,
        }}
        animate={{
          x: ['-100%', '100%'],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
    </div>
  );
});

/**
 * NeoSkeletonAvatar - Circular avatar placeholder
 */
export const NeoSkeletonAvatar = memo(function NeoSkeletonAvatar({
  size = 48,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <NeoSkeleton
      width={size}
      height={size}
      variant="circular"
      className={className}
    />
  );
});


export default NeoSkeleton;
