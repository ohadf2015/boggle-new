'use client';

import React, { useEffect, useRef, type MutableRefObject, type RefObject } from 'react';
import { m } from 'framer-motion';
import { letterPoint, toDiscPercent, type DiscPoint } from '@/lib/wordWheel/discGeometry';
import { useWheel3dView } from '../wheel3d/wheel3dContext';
import type { WheelWordFxEvent } from './useWheelWordFx';

const INK = '#0b1530';
const LIME = '#bfff00';
const RED = '#ff3366';
const PINK = '#ff5cb8';
const PINK_DEEP = '#a30a62';

interface WheelTrailProps {
  indices: number[];
  outerCount: number;
  discRef: RefObject<HTMLDivElement | null>;
  pointerPosRef: MutableRefObject<{ x: number; y: number } | null>;
  draggingRef: MutableRefObject<boolean>;
  fx: WheelWordFxEvent | null;
  checking?: boolean;
  reducedMotion: boolean;
}

const toPoints = (pts: DiscPoint[]) => pts.map((p) => `${p.x},${p.y}`).join(' ');

/** Ink-edged line (lime, or a raised pink ribbon on the 3D wheel) through the chosen letters, with a live tail to the finger. */
const WheelTrail: React.FC<WheelTrailProps> = ({
  indices, outerCount, discRef, pointerPosRef, draggingRef, fx, checking = false, reducedMotion,
}) => {
  const { on: is3d } = useWheel3dView();
  const line = is3d ? PINK : LIME;
  const tailInkRef = useRef<SVGLineElement>(null);
  const tailRef = useRef<SVGLineElement>(null);
  const pts = indices.map((i) => letterPoint(i, outerCount));
  const last = pts[pts.length - 1] ?? null;

  useEffect(() => {
    if (!last) return;
    let raf = 0;
    // Measured once per drag: a per-frame read right after the attribute writes forced a full layout every frame.
    let rect: DOMRect | null = null;
    let shown = false;
    const tick = () => {
      const pos = pointerPosRef.current;
      const lines = [tailInkRef.current, tailRef.current];
      if (draggingRef.current && !rect) rect = discRef.current?.getBoundingClientRect() ?? null;
      if (!draggingRef.current) rect = null;
      if (pos && rect && rect.width > 0) {
        const p = toDiscPercent(pos.x, pos.y, rect);
        for (const line of lines) {
          line?.setAttribute('x2', String(p.x));
          line?.setAttribute('y2', String(p.y));
          if (!shown) line?.setAttribute('visibility', 'visible');
        }
        shown = true;
      } else if (shown) {
        for (const line of lines) line?.setAttribute('visibility', 'hidden');
        shown = false;
      }
      // jsdom drops requestAnimationFrame after the test that stubbed it; a late tick must not throw.
      if (typeof requestAnimationFrame !== 'function') return;
      raf = requestAnimationFrame(tick);
    };
    if (typeof requestAnimationFrame !== 'function') return;
    raf = requestAnimationFrame(tick);
    return () => {
      if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf);
    };
  }, [last, discRef, pointerPosRef, draggingRef]);

  const ghostPts = fx ? fx.indices.map((i) => letterPoint(i, outerCount)) : [];
  const ghostColor = fx?.kind === 'bad' ? RED : '#ffffff';

  return (
    <svg
      data-testid="wheel-trail"
      aria-hidden
      viewBox="0 0 100 100"
      className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
      style={{ zIndex: 1 }}
    >
      {ghostPts.length > 1 && fx && (
        <m.g
          key={fx.id}
          data-testid="wheel-trail-ghost"
          data-kind={fx.kind}
          initial={{ opacity: 1, x: 0 }}
          animate={fx.kind === 'bad' && !reducedMotion
            ? { opacity: [1, 1, 0], x: [0, -2.2, 2.2, -1.6, 1.6, 0] }
            : { opacity: [1, 1, 0] }}
          transition={{ duration: fx.kind === 'bad' ? 0.75 : 0.5, ease: 'easeOut' }}
        >
          <polyline points={toPoints(ghostPts)} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <m.polyline
            points={toPoints(ghostPts)}
            fill="none"
            stroke={ghostColor}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ strokeWidth: 3 }}
            animate={{ strokeWidth: fx.kind === 'bad' ? 3 : [3, 4.2, 0.6] }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </m.g>
      )}
      {pts.length > 0 && (
        <g data-testid="wheel-trail-live">
          {pts.length > 1 && (
            <>
              <polyline points={toPoints(pts)} fill="none" stroke={is3d ? PINK_DEEP : LIME} strokeOpacity={is3d ? 1 : 0.22} transform={is3d ? 'translate(0 1.2)' : undefined} strokeWidth={is3d ? 5 : 8.5} strokeLinecap="round" strokeLinejoin="round" />
              <polyline points={toPoints(pts)} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
              <polyline
                points={toPoints(pts)}
                fill="none"
                stroke={checking ? '#ffffff' : line}
                strokeWidth={checking ? 3.4 : 2.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}
          {last && (
            <>
              <line ref={tailInkRef} x1={last.x} y1={last.y} x2={last.x} y2={last.y} stroke={INK} strokeWidth={3.6} strokeLinecap="round" visibility="hidden" />
              <line ref={tailRef} x1={last.x} y1={last.y} x2={last.x} y2={last.y} stroke={line} strokeWidth={1.8} strokeLinecap="round" visibility="hidden" opacity={0.9} />
            </>
          )}
        </g>
      )}
    </svg>
  );
};

export default WheelTrail;
