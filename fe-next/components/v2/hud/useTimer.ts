'use client';
import { useEffect, useState } from 'react';

/** Whole seconds until `endsAt`, updated only when the number changes. */
export function useSecondsLeft(endsAt: number | null, clock: () => number): number | null {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (endsAt === null) {
      setLeft(null);
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      const ms = endsAt - clock();
      setLeft(Math.max(0, Math.ceil(ms / 1000)));
      if (ms > 0) timer = setTimeout(step, (ms % 1000) + 15);
    };
    step();
    return () => clearTimeout(timer);
  }, [endsAt, clock]);
  return left;
}
