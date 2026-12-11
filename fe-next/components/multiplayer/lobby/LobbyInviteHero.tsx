'use client';

import type { ReactNode } from 'react';
import { Check, Share2, UserPlus } from 'lucide-react';
import { useRoomInvite } from './useRoomInvite';
import { cn } from '@/lib/utils';

type T = (path: string, params?: Record<string, string | number>) => string;

interface LobbyInviteHeroProps {
  gameCode: string;
  /** The room host's name: the invitee's onboarding says who invited them. */
  hostName?: string;
  t: T;
  /**
   * `hero`: an empty room — inviting IS the next step, one big cyan button.
   * `quiet`: friends are in (or a joiner) — one outlined row, START/READY leads.
   */
  emphasis: 'hero' | 'quiet';
  utmSource: string;
  /** Small status beside the headline (e.g. who can find this room). */
  badge?: ReactNode;
  className?: string;
}

/**
 * The lobby's invite card. ONE action: the native share sheet with a link
 * that names the host, or a copy where there is no sheet. The QR and the
 * big code live in the invite sheet (tap the header code) and on the
 * desktop/TV rail, where someone can actually scan it.
 */
export function LobbyInviteHero({ gameCode, hostName, t, emphasis, utmSource, badge, className }: LobbyInviteHeroProps) {
  const { share, copied } = useRoomInvite({ gameCode, hostName, utmSource, t });
  const hero = emphasis === 'hero';
  const label = copied ? t('share.linkCopied') : t(hero ? 'mpUi.lobby.inviteTitle' : 'mpUi.lobby.invite');
  const Icon = copied ? Check : hero ? Share2 : UserPlus;

  return (
    <section
      data-testid="lobby-invite-hero"
      data-emphasis={emphasis}
      className={cn(
        'relative flex min-w-0 rounded-neo-lg border-2',
        hero
          ? 'flex-col gap-2.5 border-neo-cyan bg-neo-navy-light p-3 shadow-hard'
          : 'items-center gap-3 border-neo-cream/40 bg-neo-navy-light/70 px-3 py-2',
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2">
        <div className="min-w-0 flex-1">
          <h2 className={cn('font-neo-display font-bold leading-tight text-neo-white', hero ? 'text-lg' : 'text-sm')}>
            {t(hero ? 'mpUi.lobby.inviteHeadline' : 'mpUi.lobby.inviteMore')}
          </h2>
          {hero && <p className="text-sm font-bold leading-snug text-neo-white/75">{t('mpUi.lobby.inviteSub')}</p>}
        </div>
        {badge}
      </div>
      <button
        type="button"
        data-testid="lobby-invite-button"
        data-primary={hero || undefined}
        onClick={() => { void share(); }}
        className={cn(
          'shrink-0 inline-flex items-center justify-center gap-2 rounded-neo font-neo-display font-bold uppercase tracking-wide transition-transform',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neo-white',
          hero
            ? 'w-full min-h-14 border-3 border-neo-black bg-neo-cyan text-neo-black text-lg shadow-hard motion-safe:hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-hard-pressed'
            : 'min-h-11 px-4 border-2 border-neo-cyan bg-neo-navy text-neo-cyan text-sm hover:bg-neo-cyan/10 active:translate-y-0.5',
        )}
      >
        <Icon aria-hidden="true" className={hero ? 'h-6 w-6' : 'h-5 w-5'} />
        <span>{label}</span>
      </button>
    </section>
  );
}
