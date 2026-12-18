'use client';

/**
 * LeagueRivalsCard — Shows the 2 players directly above and below
 * the current player in their weekly league standings.
 * Compact card for the landing page. Neo-brutalist style.
 */

import Avatar from '@/components/Avatar';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useLeagueRivals, type LeagueRival } from '@/hooks/useLeagueRivals';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';
import { RivalPingButton } from '@/components/rivals/RivalPingButton';

function interpolate(template: string, vars: Record<string, string | number>): string {
  let result = template;
  for (const [key, value] of Object.entries(vars)) {
    result = result.replace(`{{${key}}}`, String(value));
  }
  return result;
}

function RivalRow({
  rival,
  label,
  labelColor,
  showPing,
}: {
  rival: LeagueRival;
  label: string;
  labelColor: string;
  /** Ping the rival (existing rival ping, with its block/report menu). Off for the viewer's own row. */
  showPing: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5 px-3.5 py-2.5">
      {/* Position */}
      <span className="font-mono text-[13px] font-extrabold text-neo-white/80 w-[26px] shrink-0 text-center">
        #{rival.position}
      </span>

      {/* Avatar */}
      <Avatar customAvatar={rival.customAvatar} userId={rival.userId} pixelSize={40} className="shrink-0" />

      {/* Name + gap label */}
      <div className="flex-1 min-w-0">
        <p className="text-base font-extrabold text-white truncate">{rival.username}</p>
        <p className={`text-xs font-bold truncate ${labelColor}`}>{label}</p>
      </div>

      {/* Score */}
      <span className="shrink-0 text-base font-extrabold tabular-nums text-white me-1">
        {rival.score.toLocaleString()}
      </span>

      {showPing && rival.userId ? (
        <div className="shrink-0" data-testid="league-rival-ping">
          <RivalPingButton targetUserId={rival.userId} targetName={rival.username} context="single" iconOnly />
        </div>
      ) : (
        <span aria-hidden="true" className="w-[34px] shrink-0" />
      )}
    </div>
  );
}

function PlayerRow({
  position,
  score,
  youLabel,
  avatar,
}: {
  position: number;
  score: number;
  youLabel: string;
  avatar: { userId?: string; customAvatar?: CustomAvatarConfig | null };
}) {
  return (
    <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-neo-yellow/15 border-y-2 border-neo-yellow/30">
      {/* Position */}
      <span className="font-mono text-[13px] font-extrabold text-neo-yellow w-[26px] shrink-0 text-center">
        #{position}
      </span>

      <Avatar {...avatar} pixelSize={40} className="shrink-0 rounded-full ring-2 ring-neo-yellow" />

      {/* You label */}
      <div className="flex-1 min-w-0">
        <p className="text-base font-extrabold text-neo-yellow truncate">{youLabel}</p>
      </div>

      {/* Score */}
      <span className="shrink-0 text-base font-extrabold tabular-nums text-neo-yellow me-1">
        {score.toLocaleString()}
      </span>
      {/* Keeps the score aligned with the rival rows' scores, which sit before the ping icon. */}
      <span aria-hidden="true" className="w-[34px] shrink-0" />
    </div>
  );
}

export function LeagueRivalsCard() {
  const { t } = useLanguage();
  const { isAuthenticated, profile } = useAuth();
  const { above, below, player, loading } = useLeagueRivals(
    isAuthenticated ? profile?.id ?? null : null
  );

  // Loading skeleton
  if (loading) {
    return (
      <div className="border-3 border-black rounded-neo shadow-hard bg-neo-navy/80 overflow-hidden animate-pulse">
        <div className="px-3 py-2">
          <div className="h-4 w-32 bg-neo-white/10 rounded mb-3" />
          <div className="h-10 bg-neo-white/5 rounded mb-2" />
          <div className="h-10 bg-neo-yellow/10 rounded mb-2" />
          <div className="h-10 bg-neo-white/5 rounded" />
        </div>
      </div>
    );
  }

  // Don't render if not in a league
  if (!player) return null;

  const hasRivals = above || below;
  const title = t('leagueRivals.title', 'Your League Rivals');
  const youLabel = t('leagueRivals.you', 'You');

  // Compute gap labels
  const aheadLabel = above
    ? interpolate(t('leagueRivals.ahead', '{{pts}} pts ahead'), {
        pts: above.score - player.score,
      })
    : '';
  const behindLabel = below
    ? interpolate(t('leagueRivals.behind', '{{pts}} pts behind'), {
        pts: player.score - below.score,
      })
    : '';

  return (
    <div className="border-3 border-black rounded-neo shadow-hard bg-neo-navy/80 overflow-hidden w-full max-w-md">
      {/* Header */}
      <div className="px-4 pt-3 pb-2.5">
        <h3 className="text-[15px] font-extrabold text-white">
          {title}
        </h3>
      </div>

      {hasRivals ? (
        <div className="flex flex-col">
          {above && (
            <RivalRow
              rival={above}
              label={aheadLabel}
              labelColor="text-neo-pink"
              showPing={above.userId !== profile?.id}
            />
          )}
          <PlayerRow
            position={player.position}
            score={player.score}
            youLabel={youLabel}
            avatar={{ userId: profile?.id, customAvatar: profile?.avatar_config }}
          />
          {below && (
            <RivalRow
              rival={below}
              label={behindLabel}
              labelColor="text-neo-cyan"
              showPing={below.userId !== profile?.id}
            />
          )}
        </div>
      ) : (
        <div className="px-3 py-4 text-center">
          <p className="text-sm text-neo-white">
            {t('leagueRivals.noRivals', 'Climb the league to find rivals!')}
          </p>
        </div>
      )}
    </div>
  );
}
