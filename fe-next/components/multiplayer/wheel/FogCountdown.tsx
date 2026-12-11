'use client';

import React, { useEffect, useRef } from 'react';

/** Fog-of-war countdown. Ref-driven: the 250ms tick writes textContent directly, never re-rendering React. */
export const FogCountdown: React.FC<{ endsAt: number }> = ({ endsAt }) => {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const format = () => {
      const sec = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
    };
    if (ref.current) ref.current.textContent = format();
    const id = setInterval(() => {
      if (ref.current) ref.current.textContent = format();
    }, 250);
    return () => clearInterval(id);
  }, [endsAt]);
  return <span ref={ref} data-testid="fog-countdown" className="opacity-60 tabular-nums" />;
};
