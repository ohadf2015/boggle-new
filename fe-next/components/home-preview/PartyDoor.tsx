'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ChevronRight, Globe2, ShieldCheck, Users } from 'lucide-react';
import { loadStrings, type V2Strings } from '@/components/v2/strings';

type T = (key: string) => string;

/**
 * The way in to LexiClash v2 (Rarest Word and World Clash) while it is for admins
 * only. HomePreview loads this file for admins and nobody else; the page behind it
 * checks again by itself.
 */
export default function PartyDoor({ lang, t }: { lang: string; t: T }) {
  const [names, setNames] = useState<V2Strings['games'] | null>(null);
  useEffect(() => {
    let on = true;
    void loadStrings(lang).then((s) => on && setNames(s.games));
    return () => { on = false; };
  }, [lang]);

  return (
    <Link
      href={`/${lang}/v2`}
      prefetch={false}
      data-testid="hp-party-door"
      className="flex min-h-[76px] items-center gap-3 rounded-3xl border-[3px] border-black bg-neo-cyan px-4 py-3 text-start text-black shadow-[0_6px_0_0] shadow-neo-black transition-transform active:translate-y-0.5"
    >
      <span aria-hidden="true" className="flex shrink-0 -space-x-2 rtl:space-x-reverse">
        <span className="grid size-10 -rotate-6 place-items-center rounded-xl border-[3px] border-black bg-neo-yellow"><Users className="size-5" /></span>
        <span className="grid size-10 rotate-6 place-items-center rounded-xl border-[3px] border-black bg-neo-lime"><Globe2 className="size-5" /></span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-balance font-neo-display text-lg font-bold leading-tight">{names ? `${names.rarest} · ${names.globe}` : ' '}</span>
        <span className="mt-0.5 flex items-center gap-1 text-xs font-bold">
          <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
          {t('common.admin')}
        </span>
      </span>
      <ChevronRight className="size-6 shrink-0 rtl:rotate-180" aria-hidden="true" />
    </Link>
  );
}
