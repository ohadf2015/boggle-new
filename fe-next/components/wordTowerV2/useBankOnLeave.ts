'use client';

import { useEffect, useRef } from 'react';

/** Leaving with a tower standing banks it (once per run, keepalive so the POST outlives the page). */
export function useBankOnLeave(bankRun: (keepalive?: boolean) => Promise<unknown>, flushDaily: (o: { keepalive: boolean }) => void): void {
  const latest = useRef({ bankRun, flushDaily });
  latest.current = { bankRun, flushDaily };
  // Mount-only: banking pays once per run, so a callback changing identity mid-run must not run this cleanup.
  useEffect(() => {
    const onHide = () => {
      latest.current.flushDaily({ keepalive: true });
      void latest.current.bankRun(true);
    };
    window.addEventListener('pagehide', onHide);
    return () => {
      window.removeEventListener('pagehide', onHide);
      void latest.current.bankRun(true);
    };
  }, []);
}
