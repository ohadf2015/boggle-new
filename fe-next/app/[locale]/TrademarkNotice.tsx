'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { isReadingPage } from '@/lib/navigation/footerRoutes';

/** Server-rendered under every page that may name another company's game; the footer itself only mounts in the browser. */
export default function TrademarkNotice({ children }: { children: ReactNode }) {
  if (!isReadingPage(usePathname() ?? '/')) return null;
  return (
    <p data-testid="trademark-notice" className="bg-neo-navy px-4 py-4 text-center text-xs text-neo-white/80">
      <span className="mx-auto block max-w-3xl">{children}</span>
    </p>
  );
}
