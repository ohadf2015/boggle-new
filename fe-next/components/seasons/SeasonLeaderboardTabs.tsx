'use client';

import React from 'react';
import { Trophy, Clock, Archive } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export type SeasonTabKey = 'season' | 'allTime' | 'pastSeasons';

export interface SeasonLeaderboardTabsProps {
  active: SeasonTabKey;
  onChange: (key: SeasonTabKey) => void;
  className?: string;
}

const TABS: ReadonlyArray<{
  key: SeasonTabKey;
  labelKey: string;
  icon: React.ComponentType<{ className?: string }>;
  activeClass: string;
}> = [
  { key: 'season',      labelKey: 'season.thisSeason',  icon: Trophy,  activeClass: 'bg-neo-lime text-black' },
  { key: 'allTime',     labelKey: 'season.allTime',     icon: Clock,   activeClass: 'bg-neo-cyan text-black' },
  { key: 'pastSeasons', labelKey: 'season.pastSeasons', icon: Archive, activeClass: 'bg-neo-purple text-neo-white' },
];

/**
 * Translation key naming the scope currently on screen. The page subtitle used a
 * hardcoded `leaderboard.allTime`, so the header read "All-Time" while the
 * season board was showing — share the tabs' own labels instead.
 */
export function seasonScopeLabelKey(scope: SeasonTabKey): string {
  return TABS.find((tab) => tab.key === scope)?.labelKey ?? 'season.thisSeason';
}

export const SeasonLeaderboardTabs: React.FC<SeasonLeaderboardTabsProps> = ({
  active,
  onChange,
  className = '',
}) => {
  const { t } = useLanguage();

  return (
    <div
      role="tablist"
      aria-label="Leaderboard scope"
      className={`
        grid w-full grid-cols-3 gap-1 p-1 rounded-neo border-neo border-black
        bg-neo-navy shadow-hard-sm sm:inline-flex sm:w-auto
        ${className}
      `}
    >
      {TABS.map(({ key, labelKey, icon: Icon, activeClass }) => {
        const isActive = key === active;
        return (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(key)}
            className={`
              flex min-h-[48px] min-w-0 flex-col items-center justify-center gap-0.5 px-1.5 py-1.5
              text-center font-neo-display text-xs font-bold leading-tight
              sm:min-h-0 sm:flex-row sm:gap-1.5 sm:px-3 sm:py-2 sm:text-sm
              rounded-neo border-neo border-black
              transition motion-reduce:transition-none
              hover:shadow-hard
              active:translate-y-0.5 active:shadow-hard-pressed
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neo-pink
              ${isActive
                ? `${activeClass} shadow-hard-sm`
                : 'bg-neo-navy-light text-neo-white hover:bg-neo-navy'}
            `}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {t(labelKey)}
          </button>
        );
      })}
    </div>
  );
};
