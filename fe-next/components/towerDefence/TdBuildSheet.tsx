'use client';

import { ArrowUpCircle, Hammer, Link2, Star, X } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { BUILDABLE, HONE, RUNE_COST } from '@/shared/td/config';
import { combosAt, type Stats } from '@/shared/td/stats';
import type { Branch, TdState, Tower, TowerKind } from '@/shared/td/types';
import { TOWER_ART, tdArt } from './stage/tdTextures';
import type { LessonWord } from './tdQuestion';
import styles from './td.module.css';

const ACCENT: Record<TowerKind, string> = { arrow: 'bg-neo-orange', cannon: 'bg-neo-yellow', frost: 'bg-neo-cyan', mage: 'bg-neo-purple', barracks: 'bg-neo-lime' };

interface Props {
  pad: number;
  towers: TdState['towers'];
  tower: Tower | undefined;
  stats: Stats | null;
  gold: number;
  words: readonly LessonWord[];
  runeChoices: number[];
  buildCost: (kind: TowerKind) => number;
  upgradeCost: (branch?: Branch) => number | null;
  sellValue: number;
  honeCost: number | null;
  onHone: () => void;
  onBuild: (kind: TowerKind) => void;
  onUpgrade: (branch?: Branch) => void;
  onInscribe: (word: number) => void;
  onSell: () => void;
  onClose: () => void;
}

const panel = 'relative rounded-neo border-[3px] border-neo-black bg-neo-cream p-2.5 text-neo-black shadow-hard';
const small = 'flex min-h-10 items-center justify-center gap-1 rounded-neo border-[3px] border-neo-black px-2 font-neo-display text-sm font-black text-neo-black shadow-hard-sm active:translate-y-0.5 disabled:opacity-45';

function Coin({ n }: { n: number }) {
  return (
    <span className="flex items-center gap-0.5 text-xs font-black tabular-nums">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={tdArt('coin')} alt="" className="size-3.5" />
      {n}
    </span>
  );
}

export function TdBuildSheet(p: Props) {
  const { t } = useLanguage();
  const { tower, gold } = p;
  const close = (
    <button type="button" onClick={p.onClose} aria-label={t('wordSiegeTd.close')} className="absolute -top-3 end-2 grid size-8 place-items-center rounded-full border-[3px] border-neo-black bg-neo-pink text-neo-white shadow-hard-sm">
      <X className="size-4" aria-hidden />
    </button>
  );

  if (!tower) {
    return (
      <div className={cn(panel, styles.popIn)} data-testid="td-build-sheet">
        {close}
        <p className="mb-2 font-neo-display text-base font-black uppercase">{t('wordSiegeTd.build')}</p>
        <div className="grid grid-cols-5 gap-1">
          {BUILDABLE.map((kind) => {
            const cost = p.buildCost(kind);
            const combos = combosAt({ towers: p.towers }, p.pad, kind);
            return (
              <button
                key={kind}
                type="button"
                disabled={gold < cost}
                onClick={() => p.onBuild(kind)}
                data-testid={`td-build-${kind}`}
                className={cn('flex min-w-0 flex-col items-center rounded-neo border-[3px] border-neo-black px-0.5 pb-1 pt-0.5 shadow-hard-sm active:translate-y-0.5 active:shadow-none disabled:opacity-45', ACCENT[kind])}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={TOWER_ART(kind, 1, null)} alt="" className="h-10 w-auto drop-shadow-[0_3px_0_rgb(var(--neo-black)/0.35)]" />
                <span className="max-w-full text-center font-neo-display text-[11px] font-black leading-none text-neo-black [overflow-wrap:anywhere] sm:text-xs">{t(`wordSiegeTd.towers.${kind}.name`)}</span>
                <Coin n={cost} />
                {combos.length > 0 && (
                  <span className="mt-0.5 flex max-w-full items-center gap-0.5 rounded-sm bg-neo-black px-0.5 text-[10px] font-black leading-tight text-neo-lime" data-testid={`td-combo-preview-${kind}`}>
                    <Link2 className="size-2.5 shrink-0" aria-hidden />
                    <span className="truncate">{t(`wordSiegeTd.combos.${combos[0]!.id}.name`)}</span>
                    {combos.length > 1 && <span className="shrink-0">+{combos.length - 1}</span>}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs font-bold leading-snug text-neo-black/80">{t('wordSiegeTd.comboHint')}</p>
      </div>
    );
  }

  const st = p.stats;
  const forks = tower.tier === 2;
  const branches: Branch[] = forks ? [0, 1] : [0];
  return (
    <div className={cn(panel, styles.popIn, 'flex flex-col gap-2')} data-testid="td-tower-sheet">
      {close}
      <div className="flex items-center gap-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={TOWER_ART(tower.kind, tower.tier, tower.branch)} alt="" className="h-14 w-auto" />
        <div className="min-w-0 flex-1">
          <p className="font-neo-display text-base font-black leading-tight">
            {tower.branch === null ? t(`wordSiegeTd.towers.${tower.kind}.name`) : t(`wordSiegeTd.branches.${tower.kind}.${tower.branch}.name`)}{' '}
            <span className="text-sm">{t('wordSiegeTd.tier', { n: tower.tier })}</span>
            {tower.rank > 0 && (
              <span className="ms-1 inline-flex items-center gap-0.5 align-middle text-xs text-neo-orange" data-testid="td-rank">
                <Star className="size-3 fill-current" aria-hidden />
                {tower.rank}
              </span>
            )}
          </p>
          {st && <p className="text-xs font-black tabular-nums">{t('wordSiegeTd.stats', { dmg: Math.round(st.damage), range: Math.round(st.range) })}</p>}
          {tower.stunned > 0 && <p className="text-xs font-black text-neo-red">{t('wordSiegeTd.stunned')}</p>}
          <div className="mt-0.5 flex flex-wrap gap-1" data-testid="td-combos">
            {(st?.combos ?? []).map((id, i) => (
              <span key={i} className="flex items-center gap-0.5 rounded-sm bg-neo-black px-1 text-[11px] font-black text-neo-lime" title={t(`wordSiegeTd.combos.${id}.blurb`)}>
                <Link2 className="size-3" aria-hidden />
                {t(`wordSiegeTd.combos.${id}.name`)}
              </span>
            ))}
          </div>
        </div>
        <button type="button" onClick={p.onSell} data-testid="td-sell" className={cn(small, 'bg-neo-cream')}>
          {t('wordSiegeTd.sell', { gold: p.sellValue })}
        </button>
      </div>
      <div className={cn('grid gap-1.5', forks ? 'grid-cols-2' : 'grid-cols-1')}>
        {tower.tier >= 3 ? (
          p.honeCost === null ? (
            <button type="button" disabled data-testid="td-upgrade" className={cn(small, 'bg-neo-lime')}>{t('wordSiegeTd.maxed')}</button>
          ) : (
            <button type="button" onClick={p.onHone} disabled={gold < p.honeCost} data-testid="td-hone" className={cn(small, 'h-auto flex-col items-start bg-neo-orange py-1 text-start')}>
              <span className="flex w-full items-center gap-1">
                <Hammer className="size-4 shrink-0" aria-hidden />
                <span className="min-w-0 flex-1 truncate">{t('wordSiegeTd.hone', { n: tower.rank + 1, max: HONE.maxRank })}</span>
                <Coin n={p.honeCost} />
              </span>
              <span className="text-[11px] font-bold leading-tight">{t('wordSiegeTd.honeBlurb', { pct: Math.round(HONE.damage * 100) })}</span>
            </button>
          )
        ) : (
          branches.map((b) => {
            const cost = p.upgradeCost(b)!;
            return (
              <button key={b} type="button" onClick={() => p.onUpgrade(b)} disabled={gold < cost} data-testid={forks ? `td-branch-${b}` : 'td-upgrade'} className={cn(small, 'h-auto flex-col items-start bg-neo-lime py-1 text-start')}>
                <span className="flex w-full items-center gap-1">
                  {forks ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={TOWER_ART(tower.kind, 3, b)} alt="" className="h-8 w-auto shrink-0" />
                  ) : (
                    <ArrowUpCircle className="size-4 shrink-0" aria-hidden />
                  )}
                  <span className="min-w-0 flex-1 truncate">{forks ? t(`wordSiegeTd.branches.${tower.kind}.${b}.name`) : t('wordSiegeTd.upgradeTo', { n: 2 })}</span>
                  <Coin n={cost} />
                </span>
                {forks && <span className="text-[11px] font-bold leading-tight">{t(`wordSiegeTd.branches.${tower.kind}.${b}.blurb`)}</span>}
              </button>
            );
          })
        )}
      </div>
      {p.runeChoices.length > 0 && (
        <div data-testid="td-runes">
          <p className="mb-1 flex items-center gap-1 font-neo-display text-xs font-black uppercase">
            {t('wordSiegeTd.rune')} <Coin n={RUNE_COST} />
          </p>
          <div className="grid grid-cols-3 gap-1">
            {p.runeChoices.map((w) => (
              <button
                key={w}
                type="button"
                dir="auto"
                onClick={() => p.onInscribe(w)}
                disabled={tower.rune === w || gold < RUNE_COST}
                aria-pressed={tower.rune === w}
                className={cn(small, 'min-h-9 break-words px-1', tower.rune === w ? 'bg-neo-purple text-neo-white disabled:opacity-100' : 'bg-neo-white')}
              >
                {p.words[w]?.word}
              </button>
            ))}
          </div>
          <p className="mt-1 text-[11px] font-bold leading-snug text-neo-black/80">
            {tower.rune === null ? t('wordSiegeTd.runeHint') : t('wordSiegeTd.runeOn', { word: p.words[tower.rune]?.word ?? '' })}
          </p>
        </div>
      )}
    </div>
  );
}
