'use client';

import { Crown } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { titleLabelKey, titleRarity } from '@/lib/titles/playerTitles';
import { RARITY_TOKENS, type VisualTier } from '@/lib/avatar/rarity';
import { cn } from '@/lib/utils';

export interface TitleBadgeProps {
  title?: string | null;
  size?: 'sm' | 'lg';
  /** Level-up moment: adds a "New title" kicker above the badge. */
  announce?: boolean;
  className?: string;
}

/**
 * Solid neo-brutalist fill per rarity, black ink on every fill (contrast rule).
 * Hues follow the shared avatar rarity scheme: bronze, silver, gold, and the
 * gold-pink-cyan legendary blend.
 */
export const TITLE_RARITY_FILL: Record<VisualTier, string> = {
  common: 'bg-[#C49A6C] text-neo-black',
  rare: 'bg-[#E2E8F0] text-neo-black',
  epic: 'bg-[#FFE066] text-neo-black',
  legendary: 'bg-gradient-to-r from-[#FFD700] via-[#FF6EC7] to-[#00FFFF] text-neo-black',
};

export function TitleBadge({ title, size = 'sm', announce = false, className }: TitleBadgeProps) {
  const { t } = useLanguage();
  if (!title) return null;
  const rarity = titleRarity(title);
  const label = t(titleLabelKey(title));
  const badge = (
    <span
      data-testid="title-badge"
      data-rarity={rarity}
      title={`${label} · ${t(RARITY_TOKENS[rarity].labelKey)}`}
      className={cn(
        'inline-flex max-w-full items-center gap-1 rounded-md border-2 border-neo-black font-black uppercase tracking-wide shadow-hard-sm',
        TITLE_RARITY_FILL[rarity],
        rarity === 'legendary' && 'bg-[length:200%_100%] motion-safe:animate-gradient-x',
        size === 'lg' ? 'px-3 py-1 text-sm' : 'px-1.5 py-px text-[10px] leading-tight',
        !announce && className,
      )}
    >
      <Crown className={size === 'lg' ? 'h-4 w-4 shrink-0' : 'h-3 w-3 shrink-0'} aria-hidden="true" />
      <span className="truncate">{label}</span>
    </span>
  );
  if (!announce) return badge;
  return (
    <span className={cn('inline-flex flex-col items-center gap-1', className)}>
      <span className="text-xs font-black uppercase tracking-[0.16em] text-neo-yellow">
        {t('progression.titles.newTitle')}
      </span>
      {badge}
    </span>
  );
}

export default TitleBadge;
