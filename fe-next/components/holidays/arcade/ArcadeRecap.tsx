'use client';

import { useLanguage } from '@/contexts/LanguageContext';

/** The round in two or three counts, so the results say how it went, not just a number. */
export default function ArcadeRecap({ recap }: { recap: Record<string, number> }) {
  const { t } = useLanguage();
  const items = Object.entries(recap);
  if (!items.length) return null;
  return (
    <dl data-testid="arcade-recap" className="grid w-full max-w-xs gap-2" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map(([key, value]) => (
        <div key={key} className="flex flex-col items-center justify-center rounded-xl border-[3px] border-black bg-neo-navy-light px-1 py-1.5 shadow-hard-sm">
          <dd className="font-neo-display text-xl font-black tabular-nums leading-none text-neo-white">{value}</dd>
          <dt className="mt-1 text-center text-[11px] font-bold leading-tight text-neo-white/75">{t(`holiday.arcade.recap.${key}`)}</dt>
        </div>
      ))}
    </dl>
  );
}
