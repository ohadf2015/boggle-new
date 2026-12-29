'use client';

import React, { memo, useRef, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { Bot, Check, Crown, Pencil, Plus, X } from 'lucide-react';
import Avatar from '../../../components/Avatar';
import { useSocket } from '../../../utils/SocketContext';
import { useLobbyEmotes } from '@/hooks/useLobbyEmotes';
import { cn } from '../../../lib/utils';
import { ConfirmationDialog } from '../../../components/ui/ConfirmationDialog';
import { MAX_BOTS_PER_ROOM } from '@/shared/constants/gameConstants';
import { SeatNameText } from '@/components/multiplayer/lobby/SeatName';
import { lobbySeats, readyTally, lobbyMax, LOBBY_SEATS, type LobbyPlayerInput, type LobbySeat } from '@/components/multiplayer/lobby/lobbySeats';
import { deskWall, tvWall, useHiddenBelow } from './rosterLayout';
import styles from '@/components/multiplayer/lobby/lobby.module.css';
import { JoinBurst, seatMotionStyle, useArrivals, useRosterAnnouncer } from '@/components/multiplayer/lobby/seatMotion';
import { ReactionFloat } from '@/components/multiplayer/lobby/ReactionFloat';
import { WaitingGameDock } from '@/components/multiplayer/lobby/waitingGame/WaitingGameDock';
import { lowEndMotion } from '@/lib/animation/variety';
import useReducedMotion from '@/hooks/useReducedMotion';
import useCalmMotion from '@/hooks/useCalmMotion';

type T = (path: string, params?: Record<string, string | number>) => string;

interface PlayerRosterProps {
  players: LobbyPlayerInput[];
  username: string;
  gameCode: string;
  maxPlayers: number;
  /** @deprecated the crown is the host label now. */
  hostLabel?: string;
  t: T;
  /** @deprecated seat size is responsive now. */
  compact?: boolean;
  /** Fired when I tap my own avatar — open the avatar builder. */
  onSelfAvatarClick?: () => void;
  /** Called with a trimmed new name when I rename myself. */
  onSelfNameChange?: (newName: string) => void;
  /** Gate name editing (authenticated names are server-owned). */
  canEditSelfName?: boolean;
  /** Rendered at the end of the header row (e.g. the TV/projector toggle). */
  headerExtra?: React.ReactNode;
  /** My own seat controls (the emote trigger), rendered on my seat under my name. */
  selfActions?: React.ReactNode;
  /** Usernames the server reports as lobby-ready. */
  readyUsernames?: string[];
  /**
   * `host`: empty seats are "+ BOT" buttons, bots/players can be removed.
   * `guest`: read-only, empty seats say "Join".
   * `tv`: read-only projector seats at couch-distance size.
   */
  variant?: 'host' | 'guest' | 'tv';
  /** Host "Play while you wait" chip under the seats (off for classroom rooms). */
  waitingGame?: boolean;
  /** Host: empty chairs are "+ BOT" buttons. Off where adding a bot lives in the lobby's "more" tray. */
  botChairs?: boolean;
  /** Under the seats, inside the roster (the one-tap reactions). */
  footer?: React.ReactNode;
  className?: string;
}

const AVATAR_PX = { host: 128, guest: 128, tv: 160 } as const;

const seatBox = { width: 'var(--seat)', height: 'var(--seat)' } as const;

/**
 * Seat names wrap to two centred, balanced lines so a 12-20 char name stays
 * readable in a ~78px phone column instead of collapsing to "LobHo…". They wrap
 * at whole words and at a username's natural seams (<SeatNameText>: camel humps,
 * letter→digit, `_-.`) — never at any character, which orphaned "0p" under
 * "LobJoinTp4s". break-word is only the fallback for a seamless over-long token.
 */
const SEAT_NAME = 'max-w-full min-w-0 text-center line-clamp-2 max-[719px]:line-clamp-3 max-[719px]:tracking-tight text-balance [overflow-wrap:break-word]';

/**
 * The lobby seat grid: every player (at least 8 chairs) from `lobbySeats` → `toMpRoster`, the one
 * roster source. Phone and desktop both use a 4-column grid so all 8 chairs
 * stay on screen (a horizontal strip clipped the 4th "+ BOT" chair with no
 * scroll cue). Bigger rooms wrap or, at ≥720px, scroll inside the height the
 * mode picker leaves. A join pops a seat in, a ready player gets a lime check
 * stamp, the host's empty chairs are "+ BOT" buttons.
 */
export const PlayerRoster = memo(function PlayerRoster({
  players,
  username,
  gameCode,
  maxPlayers,
  t,
  onSelfAvatarClick,
  onSelfNameChange,
  canEditSelfName = false,
  headerExtra,
  selfActions,
  readyUsernames = [],
  variant = 'host',
  waitingGame = true,
  botChairs = true,
  footer,
  className,
}: PlayerRosterProps): React.ReactElement {
  const { socket } = useSocket();
  // Emotes face-swap the avatar for the whole room (server-echoed).
  const { emotesByUsername } = useLobbyEmotes({ socket });
  const seats = lobbySeats(players, username, readyUsernames);
  const tally = readyTally(seats);
  const isHostView = variant === 'host';
  const chairs = Math.min(maxPlayers, LOBBY_SEATS);
  const isTv = variant === 'tv';
  // Off the TV wall, chairs only finish the current row of four (plus one free row once it is full):
  // a second row of empty chairs pushed the phone lobby into scrolling.
  const shownChairs = isTv ? chairs : Math.min(chairs, Math.ceil((seats.length + 1) / 4) * 4);
  const emptyCount = Math.max(0, shownChairs - seats.length);
  const capShown = seats.length > chairs ? lobbyMax(seats.length) : chairs;
  const wall = tvWall(seats.length);
  const desk = deskWall(seats.length);
  const dense = isTv && wall.dense;
  const wallHidden = isTv ? seats.length - wall.shown : 0;
  const botCount = seats.filter((s) => s.isBot).length;
  const arrivals = useArrivals(seats.map((s) => s.id));
  const announcement = useRosterAnnouncer(seats.map((s) => s.name), t);
  const reducedMotion = useReducedMotion();
  const calmMotion = useCalmMotion();
  const bob = !calmMotion && !isTv && !lowEndMotion();
  // Me first, then everyone else — in RTL that puts the host on the right, matching reading order.
  const meSeat = seats.find((s) => s.id === username);
  // A TV wall past its tile cap keeps the newest joiners: they are the ones scanning for their face.
  const otherSeats = seats.filter((s) => s.id !== username).slice(wallHidden > 0 ? -wall.shown : 0);
  const gridRef = useRef<HTMLDivElement>(null);
  const seatsBelow = useHiddenBelow(gridRef, seats.length);
  const hiddenBelow = isTv ? 0 : seatsBelow;
  const canAddBot = isHostView && botChairs && seats.length < chairs && botCount < MAX_BOTS_PER_ROOM;
  // Ohad 2026-09-27: at most MAX_BOTS_PER_ROOM clickable "+ BOT" chairs — the
  // room cap stays 3; the leftover empty seats render as plain open chairs so
  // the strip doesn't look like a wall of bot buttons.
  const botSlots = canAddBot ? Math.min(MAX_BOTS_PER_ROOM - botCount, emptyCount) : 0;

  const [gameOpen, setGameOpen] = useState(false);
  const [isEditingSelfName, setIsEditingSelfName] = useState(false);
  const [selfNameDraft, setSelfNameDraft] = useState(username);
  // { name, description } keeps the dialog text stable through its exit.
  const [pendingKick, setPendingKick] = useState<{ name: string; description: string } | null>(null);

  const commitSelfNameEdit = () => {
    const trimmed = selfNameDraft.trim();
    if (trimmed && trimmed !== username) onSelfNameChange?.(trimmed);
    setIsEditingSelfName(false);
  };

  const addBot = () => {
    socket?.emit('addBot', { difficulty: 'medium', gameCode });
  };

  const removeSeat = (seat: LobbySeat) => {
    if (seat.isBot) {
      socket?.emit('removeBot', { username: seat.id, gameCode });
      return;
    }
    setPendingKick({ name: seat.id, description: t('hostView.kickConfirm', { name: seat.id }) });
  };

  const confirmKick = () => {
    if (pendingKick) socket?.emit('kickPlayer', { targetUsername: pendingKick.name });
    setPendingKick(null);
  };

  const nameSize = cn(
    isTv ? 'text-[clamp(16px,2.2vh,24px)]' : 'text-xs max-[719px]:text-sm desktop-tall:text-[length:calc(14px*var(--mp-u,1))]',
    dense && 'line-clamp-1 text-[clamp(13px,1.8vh,20px)]',
  );

  const renderSeat = (seat: LobbySeat) => {
    const isMe = seat.id === username;
    const face = (
      <span
        className={cn(
          // Avatar pins an inline px size; `!` lets the face fill the responsive seat.
          'block rounded-full border-[3px] overflow-hidden bg-neo-navy-light shadow-hard-sm transition-colors duration-300 [&>div]:!w-full [&>div]:!h-full',
          // Ready lights the seat up live: the ring flips lime and the face pops once.
          seat.isReady ? cn('border-neo-lime', styles.readyGlow) : 'border-neo-black',
          isMe && 'outline-[3px] outline-solid outline-neo-lime outline-offset-2',
          seat.conn !== 'ok' && 'grayscale',
        )}
        style={seatBox}
      >
        <Avatar
          customAvatar={seat.avatar?.customAvatar ?? undefined}
          userId={seat.name}
          pixelSize={AVATAR_PX[variant]}
          mode="multiplayer"
          className="w-full h-full"
          mood={emotesByUsername[seat.name]?.emote}
        />
      </span>
    );
    const reaction = emotesByUsername[seat.name];
    return (
      // A leaver fades and shrinks out; the seats left behind glide to close the gap (layout).
      <m.div
        key={seat.id}
        layout={!isTv}
        exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.22 } }}
        data-testid="lobby-seat"
        data-player={seat.id}
        data-me={String(isMe)}
        data-ready={seat.isReady || undefined}
        className={cn(
          'group/seat relative flex flex-col items-center gap-1 min-w-0 w-full',
          styles.seatIn,
        )}
        style={seatMotionStyle(seat.id)}
      >
        <div className={cn('relative shrink-0', bob && styles.bob)} data-bob={bob || undefined} style={seatBox}>
          {!reducedMotion && !isMe && arrivals.has(seat.id) && <JoinBurst />}
          {reaction && <ReactionFloat key={reaction.nonce} emote={reaction.emote} />}
          {isMe && onSelfAvatarClick ? (
            <button
              type="button"
              onClick={onSelfAvatarClick}
              data-testid="self-edit-avatar-button"
              aria-label={t('playerView.editAvatar')}
              className="relative block rounded-full transition-transform hover:scale-105 active:scale-95"
            >
              {face}
              <span className="absolute -bottom-0.5 -start-0.5 w-6 h-6 rounded-full bg-neo-cyan border-2 border-neo-black shadow-hard-sm flex items-center justify-center">
                <Pencil aria-hidden="true" className="w-3 h-3 text-neo-black" />
              </span>
            </button>
          ) : face}
          {seat.isHost && (
            <Crown
              data-testid="lobby-seat-crown"
              aria-label={t('mpUi.shell.host')}
              className="absolute -top-4 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 w-6 h-6 text-neo-yellow fill-neo-yellow stroke-neo-black stroke-[1.5]"
            />
          )}
          {seat.isBot && (
            <span
              aria-label={t('hostView.bot')}
              className={cn('absolute -bottom-1 -start-1 rounded-full bg-neo-cyan border-2 border-neo-black flex items-center justify-center shadow-hard-sm', dense ? 'w-5 h-5' : 'w-6 h-6')}
            >
              <Bot aria-hidden="true" className="w-3.5 h-3.5 text-neo-black" />
            </span>
          )}
          {seat.isReady && (
            <span
              data-testid="roster-ready-badge"
              aria-label={t('playerView.readyConfirmed')}
              className={cn(
                'absolute -bottom-1 -end-1 rounded-full bg-neo-lime border-2 border-neo-black flex items-center justify-center shadow-hard-sm',
                dense ? 'w-5 h-5' : 'w-7 h-7',
                styles.stamp,
              )}
            >
              <Check aria-hidden="true" className={cn('text-neo-black stroke-[3.5]', dense ? 'w-3 h-3' : 'w-4 h-4')} />
            </span>
          )}
          {isHostView && !isMe && (
            <button
              type="button"
              onClick={() => removeSeat(seat)}
              aria-label={seat.isBot ? t('hostView.removeBot') : t('hostView.kickPlayer')}
              className={cn(
                'absolute -top-1 -end-1 z-10 w-6 h-6 rounded-full bg-neo-red border-2 border-neo-black flex items-center justify-center shadow-hard-sm transition-opacity',
                seat.isBot ? 'opacity-100' : 'opacity-0 group-hover/seat:opacity-100 focus-visible:opacity-100',
              )}
            >
              <X aria-hidden="true" className="w-3.5 h-3.5 text-neo-black stroke-[3]" />
            </button>
          )}
        </div>
        {isMe && isEditingSelfName ? (
          <div className="flex items-center gap-1 max-w-full">
            <input
              data-testid="name-edit-input"
              type="text"
              value={selfNameDraft}
              onChange={(e) => setSelfNameDraft(e.target.value)}
              maxLength={20}
              autoFocus
              onBlur={commitSelfNameEdit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitSelfNameEdit();
                if (e.key === 'Escape') { setIsEditingSelfName(false); setSelfNameDraft(username); }
              }}
              className="min-w-0 w-20 bg-neo-navy text-neo-white border-2 border-neo-lime rounded-neo px-1 py-0.5 text-center text-xs max-[719px]:text-base font-bold focus:outline-hidden"
            />
            <button
              type="button"
              data-testid="name-save-button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={commitSelfNameEdit}
              aria-label={t('common.save')}
              className="shrink-0 w-6 h-6 flex items-center justify-center rounded-neo border-2 border-neo-black bg-neo-lime text-neo-black"
            >
              <Check aria-hidden="true" className="w-3.5 h-3.5 stroke-[3]" />
            </button>
          </div>
        ) : isMe && canEditSelfName ? (
          <button
            type="button"
            data-testid="edit-name-button"
            onClick={() => { setSelfNameDraft(username); setIsEditingSelfName(true); }}
            aria-label={t('playerView.editName')}
            className={cn(
              'max-w-full min-w-0 flex items-center justify-center font-neo-body font-bold leading-tight text-neo-lime rounded-neo border-[2px] border-transparent hover:border-neo-cream px-0.5 max-[719px]:border-x-0 max-[719px]:px-0',
              nameSize,
            )}
          >
            <span dir="auto" className={cn(SEAT_NAME, 'underline decoration-dashed decoration-neo-lime/60 underline-offset-[3px]')}><SeatNameText name={seat.name} /></span>
          </button>
        ) : (
          <span
            dir="auto"
            className={cn(
              SEAT_NAME, 'font-neo-body font-bold leading-tight',
              nameSize,
              isMe ? 'text-neo-lime' : 'text-neo-white',
            )}
          >
            <SeatNameText name={seat.name} />
          </span>
        )}
      </m.div>
    );
  };

  // Only the first empty chair shouts its label; the rest whisper it, so a
  // near-empty room reads as "one obvious next step", not seven.
  const renderEmptySeat = (i: number) => {
    const circle = (
      <span
        className={cn(
          'flex items-center justify-center rounded-full border-[3px] border-dashed',
          i < botSlots ? 'border-neo-cyan/60 text-neo-cyan bg-neo-cyan/5' : 'border-neo-white/25 text-neo-white/40',
        )}
        style={seatBox}
      >
        <Plus aria-hidden="true" className={cn('w-1/3 h-1/3', styles.plus)} />
      </span>
    );
    const label = i < botSlots ? t('hostView.bot') : isHostView ? null : t('mpUi.entry.joinRow');
    const labelClass = cn(
      'block max-w-full truncate font-neo-display font-bold uppercase tracking-wide leading-tight',
      variant === 'tv' ? 'text-lg' : 'text-[11px] max-[719px]:text-sm max-[719px]:tracking-normal desktop-tall:text-[length:calc(12px*var(--mp-u,1))]',
      i < botSlots ? 'text-neo-cyan' : 'text-neo-white/40',
      i > 0 && 'opacity-40',
    );
    if (i < botSlots) {
      return (
        <button
          key={`empty-${i}`}
          type="button"
          data-testid="lobby-seat-empty"
          onClick={addBot}
          aria-label={t('hostView.addBot')}
          className={cn('flex flex-col items-center gap-1 min-w-0 w-full rounded-neo focus-visible:outline-2 focus-visible:outline-neo-cyan', styles.emptySeat)}
        >
          {circle}
          <span className={labelClass}>+ {label}</span>
        </button>
      );
    }
    return (
      <div key={`empty-${i}`} data-testid="lobby-seat-empty" className="flex flex-col items-center gap-1 min-w-0 w-full">
        {circle}
        <span className={labelClass}>{label}</span>
      </div>
    );
  };

  return (
    <section data-game-open={gameOpen || undefined} className={cn('relative flex flex-col gap-2 min-w-0', isTv ? wall.seat : desk.seat, className)}>
      <div className="flex items-center justify-between gap-2 min-h-11">
        <h2 className={cn('flex items-center gap-2 font-neo-display font-bold uppercase tracking-wider text-neo-white/80', variant === 'tv' ? 'text-[clamp(18px,2.6vh,28px)]' : 'text-[length:calc(14px*var(--mp-u,1))]')}>
          <span>{t('mpUi.lobby.squad')}</span>
          {dense ? (
            <span
              data-testid="roster-players-chip"
              className="rounded-full border-2 border-neo-black bg-neo-cyan text-neo-black px-3 py-1.5 leading-none shadow-hard-sm tabular-nums text-[clamp(16px,2.2vh,24px)]"
            >
              {t('mpUi.lobby.playersInRoom', { count: seats.length })}
            </span>
          ) : (
            <span data-testid="roster-count" className="tabular-nums text-neo-white" dir="ltr">{seats.length}/{capShown}</span>
          )}
          {tally.total > 0 && (
            <span
              data-testid="roster-ready-count"
              className={cn(
                'inline-flex items-center gap-1 whitespace-nowrap rounded-full border-2 border-neo-black leading-none shadow-hard-sm normal-case tracking-normal',
                // The TV chip is read from the couch: projector clamp, not the phone size.
                variant === 'tv' ? 'px-3 py-1.5 gap-2 text-[clamp(16px,2.2vh,24px)]' : 'px-2 py-0.5 text-[11px] max-[719px]:text-sm max-[719px]:leading-none',
                tally.allReady ? 'bg-neo-lime text-neo-black' : 'bg-neo-navy-light text-neo-white',
              )}
            >
              <Check aria-hidden="true" className={cn('stroke-[3]', variant === 'tv' ? 'w-5 h-5' : 'w-3 h-3')} />
              {tally.ready}/{tally.total} <span className={variant === 'tv' ? undefined : 'max-[479px]:sr-only'}>{t('hostView.playersReady')}</span>
            </span>
          )}
        </h2>
        {(headerExtra || (selfActions && !isTv)) && (
          <div className="flex items-center gap-2 shrink-0">
            {selfActions && !isTv && (
              <span data-testid="self-header-actions" className="flex items-center gap-1.5">
                <span className="font-neo-display text-[11px] max-[719px]:text-sm font-bold uppercase tracking-wide text-neo-pink">{t('lobby.emote.title')}</span>
                {selfActions}
              </span>
            )}
            {headerExtra}
          </div>
        )}
      </div>
      {/*
       * 4-column grid at every width so a standard 8-seat lobby shows every
       * chair (and every "+ BOT" slot) without a clipped horizontal strip.
       * ≥720px still uses deskWall (4-col, or auto-fill when the room grows);
       * a TV wall past its tile cap collapses the overflow into one "+N" tile.
       */}
      <div
        ref={gridRef}
        data-testid="roster-grid"
        className={cn(
          'grid max-[719px]:grid-cols-4 items-start gap-x-2 max-[719px]:gap-x-1 gap-y-3 pt-3',
          isTv ? wall.cols : desk.grid,
          dense && 'max-h-[42vh] overflow-hidden min-[720px]:gap-y-2',
          hiddenBelow > 0 && 'min-[720px]:[mask-image:linear-gradient(to_bottom,black_70%,transparent)]',
        )}
      >
        <AnimatePresence initial={false}>
          {meSeat ? renderSeat(meSeat) : null}
          {otherSeats.map(renderSeat)}
        </AnimatePresence>
        {Array.from({ length: emptyCount }, (_, i) => renderEmptySeat(i))}
        {wallHidden > 0 && (
          <div data-testid="roster-overflow-tile" className="flex flex-col items-center gap-1 min-w-0 w-full">
            <span
              className="flex items-center justify-center rounded-full border-[3px] border-neo-black bg-neo-pink text-neo-black font-neo-display font-bold tabular-nums shadow-hard-sm text-[clamp(14px,2vh,24px)]"
              style={seatBox}
              dir="ltr"
            >
              +{wallHidden}
            </span>
          </div>
        )}
      </div>
      {footer}
      {/* Joins and leaves, read out: the spring pop is the sighted half. */}
      <p data-testid="roster-announcer" aria-live="polite" className="sr-only">{announcement}</p>
      {isHostView && waitingGame && <WaitingGameDock t={t} onOpenChange={setGameOpen} className="mt-1" />}
      {hiddenBelow > 0 && (
        <button
          type="button"
          data-testid="roster-below-cue"
          onClick={() => gridRef.current?.scrollBy({ top: gridRef.current.clientHeight * 0.8, behavior: 'smooth' })}
          aria-label={t('mpUi.lobby.morePlayers', { count: hiddenBelow })}
          className="absolute bottom-0 end-2 min-w-9 rounded-full border-2 border-neo-black bg-neo-pink text-neo-black px-2.5 py-1 font-neo-display text-xs font-bold leading-none tabular-nums shadow-hard-sm max-[719px]:hidden"
        >
          <span dir="ltr">+{hiddenBelow}</span>
        </button>
      )}
      {isHostView && (
        <ConfirmationDialog
          open={pendingKick !== null}
          onOpenChange={(open) => { if (!open) setPendingKick(null); }}
          title={t('hostView.kickPlayer')}
          description={pendingKick?.description}
          confirmText={t('hostView.kickPlayer')}
          cancelText={t('common.cancel')}
          onConfirm={confirmKick}
          variant="danger"
        />
      )}
    </section>
  );
});
