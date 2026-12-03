'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { BUILDABLE, TOWERS } from '@/shared/td/config';
import type { EnemyKind, WavePlan } from '@/shared/td/types';
import { ENEMY_ART, TOWER_ART, tdArt } from './stage/tdTextures';

const totals = (plan: WavePlan) =>
  Object.entries(plan.groups.reduce<Record<string, number>>((acc, g) => ({ ...acc, [g.kind]: (acc[g.kind] ?? 0) + g.count }), {}));

/** Wide screens only: what each tower is for, and this run's wave plan with the current wave marked. */
export function TdCodex({ wave, gold, plan }: { wave: number; gold: number; plan: readonly WavePlan[] }) {
  const { t } = useLanguage();
  return (
    <div className="hidden min-h-0 flex-1 flex-col gap-3 overflow-y-auto lg:flex" data-testid="td-codex">
      <section className="rounded-neo border-[3px] border-neo-black bg-neo-cream p-2 text-neo-black shadow-hard">
        <h3 className="mb-1 font-neo-display text-xs font-black uppercase">{t('wordSiegeTd.towersTitle')}</h3>
        <ul className="flex flex-col gap-1.5">
          {BUILDABLE.map((kind) => {
            const cost = TOWERS[kind].tiers[0].cost;
            return (
              <li key={kind} className={cn('flex items-center gap-2', gold < cost && 'opacity-60')}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={TOWER_ART(kind, 1, null)} alt="" className="h-11 w-9 shrink-0 object-contain" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 font-neo-display text-sm font-black leading-tight">
                    {t(`wordSiegeTd.towers.${kind}.name`)}
                    <span className="ms-auto flex items-center gap-0.5 text-xs tabular-nums">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={tdArt('coin')} alt="" className="size-3.5" />
                      {cost}
                    </span>
                  </p>
                  <p className="text-xs font-bold leading-snug">{t(`wordSiegeTd.towers.${kind}.blurb`)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      <section className="rounded-neo border-[3px] border-neo-black bg-neo-cream p-2 text-neo-black shadow-hard">
        <h3 className="mb-1 font-neo-display text-xs font-black uppercase">{t('wordSiegeTd.wavesTitle')}</h3>
        <ol className="flex flex-col gap-1">
          {plan.map((w, i) => (
            <li
              key={i}
              aria-current={i + 1 === wave ? 'step' : undefined}
              className={cn('flex items-center gap-1.5 rounded-md px-1', i + 1 === wave && 'bg-neo-lime', i + 1 < wave && 'opacity-45')}
            >
              <span className="w-14 shrink-0 font-neo-display text-xs font-black">{t('wordSiegeTd.waveBanner', { n: i + 1 })}</span>
              {totals(w).map(([kind, count]) => (
                <span key={kind} className="flex items-center text-xs font-black tabular-nums" title={t(`wordSiegeTd.enemies.${kind}`)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={ENEMY_ART(kind as EnemyKind, 'a')} alt={t(`wordSiegeTd.enemies.${kind}`)} className="size-6 object-contain" />
                  {count}
                </span>
              ))}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
