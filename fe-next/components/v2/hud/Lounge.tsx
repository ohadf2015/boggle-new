'use client';
import { useEffect, useState } from 'react';
import { CODE_RE, EMOTES, GAMES, type RoomView } from '@/shared/v2/types';
import { MAX_BOTS } from '@/shared/v2/timing';
import { fill, useStrings } from '../strings';
import { sfx } from '../sound';
import type { RoomApi } from '../useRoom';
import css from '../v2.module.css';
import { Face, Icon } from './icons';
import { useSecondsLeft } from './useTimer';

interface Props { view: RoomView; room: RoomApi }

/** The big button. The same one starts the first game and every rematch. */
export function ReadyButton({ view, room, again }: Props & { again: boolean }) {
  const t = useStrings();
  const me = view.seats.find((s) => s.id === view.you);
  const left = useSecondsLeft(view.startsAt, room.clock);
  const slow = view.seats.filter((s) => !s.bot && s.connected && !s.ready);
  const ready = !!me?.ready;
  return (
    <div className={css.go}>
      <button
        type="button"
        className={css.big}
        data-on={ready || undefined}
        aria-pressed={ready}
        onClick={() => { (ready ? sfx.del : sfx.lock)(); void room.act({ t: 'ready', on: !ready }); }}
      >
        {ready ? t.notReady : again && view.next === view.game ? t.rematch : again ? fill(t.playNext, { game: t.games[view.next] }) : t.ready}
      </button>
      <p className={css.status} role="status">
        {left !== null && (left <= 1 ? t.startsNow : fill(t.startsIn, { n: left }))}
        {left !== null && left > 1 && slow.length > 0 && `. ${fill(t.waitingFor, { names: slow.map((s) => s.name).join(', ') })}`}
      </p>
    </div>
  );
}

export function EmoteBar({ room }: { room: RoomApi }) {
  const t = useStrings();
  return (
    <div className={css.emotes}>
      {EMOTES.map((e) => (
        <button key={e} type="button" className={css.round} aria-label={t.emotes[e]} title={t.emotes[e]} onClick={() => void room.act({ t: 'emote', e })}>
          <Face name={e} />
        </button>
      ))}
    </div>
  );
}

export function LobbyPanel({ view, room, onDress }: Props & { onDress: () => void }) {
  const t = useStrings();
  const [hint, setHint] = useState(true);
  useEffect(() => {
    if (view.warm && view.warm.built > 0) setHint(false);
  }, [view.warm]);
  return (
    <div className={css.panel}>
      <EmoteBar room={room} />
      <p className={css.hint}>{hint ? t.floorHint : fill(t.built, { n: view.warm?.built ?? 0 })}</p>
      <GamePick view={view} room={room} />
      <p className={css.how}>{view.next === 'globe' ? t.globe.how : t.howTo}</p>
      <ReadyButton view={view} room={room} again={false} />
      <div className={css.rowOf}>
        <button type="button" className={css.small} onClick={onDress}><Icon name="hat" />{t.dress}</button>
        <BotCount view={view} room={room} />
        <JoinBox room={room} />
      </div>
    </div>
  );
}

/** Which game comes next. Anybody can switch it, and everybody sees it change. */
export function GamePick({ view, room }: Props) {
  const t = useStrings();
  return (
    <div className={css.games} role="group" aria-label={t.pickGame}>
      {GAMES.map((g) => (
        <button key={g} type="button" aria-pressed={view.next === g} data-game={g} onClick={() => { sfx.boop(); void room.act({ t: 'game', game: g }); }}>
          <Icon name={g === 'globe' ? 'globe' : 'crowd'} />{t.games[g]}
        </button>
      ))}
    </div>
  );
}

function BotCount({ view, room }: Props) {
  const t = useStrings();
  const set = (n: number) => void room.act({ t: 'bots', n });
  return (
    <div className={css.stepper} role="group" aria-label={t.bots}>
      <button type="button" aria-label={t.fewerBots} disabled={view.bots <= 0} onClick={() => set(view.bots - 1)}><Icon name="minus" /></button>
      <span><b>{view.bots}</b> {t.bots}</span>
      <button type="button" aria-label={t.moreBots} disabled={view.bots >= MAX_BOTS} onClick={() => set(view.bots + 1)}><Icon name="plus" /></button>
    </div>
  );
}

function JoinBox({ room }: { room: RoomApi }) {
  const t = useStrings();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  if (!open) return <button type="button" className={css.link} onClick={() => setOpen(true)}>{t.join}</button>;
  const good = CODE_RE.test(code);
  return (
    <form
      className={css.join}
      onSubmit={(e) => {
        e.preventDefault();
        if (good) void room.goTo(code).then((r) => r.ok && setOpen(false));
      }}
    >
      <input
        autoFocus
        dir="ltr"
        value={code}
        maxLength={4}
        placeholder="WXYZ"
        aria-label={t.joinHint}
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z2-9]/g, ''))}
      />
      <button type="submit" className={css.small} disabled={!good}>{t.joinGo}</button>
    </form>
  );
}
