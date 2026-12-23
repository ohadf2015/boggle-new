'use client';

import { memo, useEffect, useState } from 'react';
import { AdaptiveAnimatePresence, AdaptiveMotion } from '@/components/motion/AdaptiveMotion';
import { Flame, Snowflake, Zap, type LucideIcon } from 'lucide-react';
import { RoundEventStrip } from '@/components/game/RoundNews';
import { RoundEventCanvas } from './RoundEventCanvas';
import type { TranslationFn, RoundEventState, RoundEventType } from '../types';

export type { RoundEventState, RoundEventType };

interface RoundEventOverlayProps {
  event: RoundEventState | null;
  t: TranslationFn;
}

// Edge glow colors per event — used by 4 independent edge strips
const EDGE_GLOW: Record<RoundEventType, { color: string; rgb: string }> = {
  blizzard:  { color: 'cyan',   rgb: '96,165,250' },
  lightning: { color: 'yellow', rgb: '250,204,21' },
  meteor:    { color: 'orange', rgb: '251,146,60' },
};

const EVENT_CONFIG: Record<RoundEventType, { warningText: string; effectText: string; icon: LucideIcon }> = {
  blizzard: { warningText: 'roundEvent.blizzardWarning', effectText: 'roundEvent.blizzardEffect', icon: Snowflake },
  lightning: { warningText: 'roundEvent.lightningWarning', effectText: 'roundEvent.lightningEffect', icon: Zap },
  meteor: { warningText: 'roundEvent.meteorWarning', effectText: 'roundEvent.meteorEffect', icon: Flame },
};

/**
 * EdgeGlow — 4 independent edge strips that pulse with staggered timing.
 * Creates an atmospheric living border without any scale transforms.
 */
const EdgeGlow = memo<{ eventType: RoundEventType }>(function EdgeGlow({ eventType }) {
  const { rgb } = EDGE_GLOW[eventType];
  const thickness = 28;

  // Each edge: gradient from event color → transparent, pulsing opacity
  const edges = [
    { side: 'top',    style: { top: 0, left: 0, right: 0, height: thickness, background: `linear-gradient(to bottom, rgba(${rgb},0.45), rgba(${rgb},0.08) 60%, transparent)` } },
    { side: 'bottom', style: { bottom: 0, left: 0, right: 0, height: thickness, background: `linear-gradient(to top, rgba(${rgb},0.45), rgba(${rgb},0.08) 60%, transparent)` } },
    { side: 'left',   style: { top: 0, left: 0, bottom: 0, width: thickness, background: `linear-gradient(to right, rgba(${rgb},0.35), rgba(${rgb},0.06) 60%, transparent)` } },
    { side: 'right',  style: { top: 0, right: 0, bottom: 0, width: thickness, background: `linear-gradient(to left, rgba(${rgb},0.35), rgba(${rgb},0.06) 60%, transparent)` } },
  ] as const;

  return (
    <>
      {edges.map(({ side, style }, i) => (
        <AdaptiveMotion.div
          key={side}
          className="absolute pointer-events-none z-40"
          style={style as React.CSSProperties}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.5, 1, 0.6, 0.9, 0.5] }}
          transition={{
            duration: 3 + i * 0.4,
            delay: i * 0.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          aria-hidden="true"
        />
      ))}
      {/* Inner ambient shadow — subtle depth */}
      <AdaptiveMotion.div
        className="absolute inset-0 pointer-events-none z-40 rounded-neo"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        style={{
          boxShadow: `inset 0 0 40px rgba(${rgb},0.12), inset 0 0 80px rgba(${rgb},0.06)`,
        }}
        aria-hidden="true"
      />
      {/* Corner accent glows */}
      {[
        { top: 0, left: 0 },
        { top: 0, right: 0 },
        { bottom: 0, left: 0 },
        { bottom: 0, right: 0 },
      ].map((pos, i) => (
        <AdaptiveMotion.div
          key={`corner-${i}`}
          className="absolute pointer-events-none z-40"
          style={{
            ...pos,
            width: 50,
            height: 50,
            background: `radial-gradient(circle at ${pos.left !== undefined ? '0% ' : '100% '}${pos.top !== undefined ? '0%' : '100%'}, rgba(${rgb},0.4), transparent 70%)`,
          } as React.CSSProperties}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.4, 0.9, 0.4] }}
          transition={{
            duration: 2,
            delay: i * 0.3 + 0.2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          aria-hidden="true"
        />
      ))}
    </>
  );
});

/**
 * RoundEventOverlay — warning strip + canvas particle effects for round events.
 * Warning: screen flash, edge glow, and a strip in the round's news slot; the letters stay playable.
 * Active: canvas-driven particles (snow/meteors/lightning) + edge glow.
 */
export const RoundEventOverlay = memo<RoundEventOverlayProps>(function RoundEventOverlay({
  event,
  t,
}) {
  const [showWarningFlash, setShowWarningFlash] = useState(false);

  // Brief screen flash when warning appears
  useEffect(() => {
    if (event?.phase === 'warning') {
      setShowWarningFlash(true);
      const timer = setTimeout(() => setShowWarningFlash(false), 200);
      return () => clearTimeout(timer);
    }
    setShowWarningFlash(false);
    return undefined;
  }, [event?.phase, event?.type]);

  if (!event || event.phase === 'idle') return null;

  const config = EVENT_CONFIG[event.type];

  return (
    <>
      {/* Screen flash on warning — bright then fade */}
      <AdaptiveAnimatePresence>
        {showWarningFlash && (
          <AdaptiveMotion.div
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="absolute inset-0 z-[60] pointer-events-none bg-white"
            aria-hidden="true"
          />
        )}
      </AdaptiveAnimatePresence>

      {event.phase === 'warning' && (
        <RoundEventStrip key={event.type} tone={event.type} icon={config.icon} title={t(config.warningText)} effect={t(config.effectText)} />
      )}

      {/* Edge glow frames the board from the warning until the event ends */}
      <AdaptiveAnimatePresence>
        {(event.phase === 'warning' || event.phase === 'active') && <EdgeGlow eventType={event.type} />}
      </AdaptiveAnimatePresence>

      {/* Canvas particle effects */}
      <RoundEventCanvas event={event} />
    </>
  );
});
