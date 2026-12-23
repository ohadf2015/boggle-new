'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';
import { mayStoreVisitorId, onConsentChange } from '@/utils/cookieConsent';

function forgetVisitor(): void {
  try {
    localStorage.removeItem('gr_did');
    localStorage.removeItem('gr_sid');
    document.cookie = 'gr_did=; Path=/; Max-Age=0; SameSite=Lax';
  } catch {
    // blocked storage holds nothing to forget
  }
}

const persist = (): void => (window.gr as { persist?: () => void } | undefined)?.persist?.();

/**
 * GrowthRadar first-party events and session replay. lazyOnload so neither competes
 * with the hero paint; a preconnect hint lives in the locale layout <head>.
 * Where consent is required, gr.js runs with data-storage="none" (ids in memory)
 * until the visitor agrees, and the recorder is not loaded at all. Replay masks
 * inputs and blocks password/email/card fields; its sample rate is a server setting.
 */
export default function GrowthRadarTags() {
  // null until mounted: the choice lives in the browser, and gr.js reads data-storage once.
  const [first, setFirst] = useState<boolean | null>(null);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const apply = () => {
      const may = mayStoreVisitorId();
      if (may) persist();
      else forgetVisitor();
      setAllowed(may);
      return may;
    };
    setFirst(apply());
    return onConsentChange(apply);
  }, []);

  if (first === null) return null;
  return (
    <>
      <Script src="https://growthradar.app/gr.js" data-key="grw_fb2d7c376b18ced8cfb4742219d40ffa" data-storage={first ? undefined : 'none'} strategy="lazyOnload" onLoad={() => { if (mayStoreVisitorId()) persist(); }} />
      <Script src="https://growthradar.app/gr-extended.js" strategy="lazyOnload" />
      {allowed && <Script src="https://growthradar.app/gr-replay.js" data-key="grw_fb2d7c376b18ced8cfb4742219d40ffa" strategy="lazyOnload" />}
    </>
  );
}
