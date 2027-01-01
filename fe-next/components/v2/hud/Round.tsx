'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ANSWER_MS, BLAST_MS, FIND_MS, GRAB_MS, HUNT_MS } from '@/shared/v2/timing';
import type { RoomView } from '@/shared/v2/types';
import { fill, useStrings } from '../strings';
import { buzz, note, sfx, tone } from '../sound';
import type { RoomApi } from '../useRoom';
import css from '../v2.module.css';
import { Keys, type KeyPress } from './Keys';
import { useSecondsLeft } from './useTimer';

const MAX_LETTERS = 28;
interface Props { view: RoomView; room: RoomApi }

/** The clue on its sign: big when it lands, small once people type. */
export function ClueSign({ view }: { view: RoomView }) {
  const t = useStrings();
  const { phase, rarest } = view;
  if (!rarest?.clue) return null;
  const big = phase.name === 'clue';
  return (
    <div className={css.sign} data-big={big || undefined}>
      <p>{rarest.double ? t.double : fill(t.clueOf, { n: phase.round, total: phase.rounds })}</p>
      <h1 dir="auto">{rarest.clue.text}</h1>
      {big && <p>{t.makeItRare}</p>}
    </div>
  );
}

export function TimeBar({ view, room }: Props) {
  const { name, startedAt, endsAt } = view.phase;
  const whole = name === 'grab' ? GRAB_MS : name === 'blast' ? BLAST_MS : name === 'find' ? FIND_MS : name === 'hunt' ? HUNT_MS : ANSWER_MS;
  const hot = name === 'answer' ? 5 : 10;
  const left = useSecondsLeft(endsAt, room.clock);
  const last = useRef<number | null>(null);
  useEffect(() => {
    if (left !== null && left !== last.current && left > 0 && left <= hot) sfx.tick(left <= 3);
    last.current = left;
  }, [left, hot]);
  // Worked out once per ending: the browser runs the bar by itself and must not be told again every second.
  const run = useMemo(() => {
    const ms = Math.max(0, (endsAt ?? 0) - room.clock());
    return { ['--from' as string]: Math.min(1, ms / whole), animationDuration: `${ms}ms` };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startedAt, endsAt]);
  if (endsAt === null) return null;
  return (
    <div className={css.time} data-low={(left ?? 99) <= hot || undefined} role="timer" aria-label={String(left ?? '')}>
      <i key={`${startedAt}-${endsAt}`} style={run} />
      <b>{left}</b>
    </div>
  );
}

export function AnswerPanel({ view, room }: Props) {
  const t = useStrings();
  const [word, setWord] = useState('');
  const [note_, setNote] = useState('');
  const [shake, setShake] = useState(0);
  const typed = useRef('');
  const sending = useRef(false);
  const me = view.seats.find((s) => s.id === view.you);
  const mine = view.rarest?.mine ?? null;

  const no = useCallback((why: string) => {
    setNote(why);
    setShake((n) => n + 1);
    sfx.no();
    buzz(40);
  }, []);

  const press = useCallback((k: KeyPress) => {
    if (sending.current || mine !== null) return;
    if (k === 'go') {
      if (!typed.current.trim()) return no(t.why['too-short']);
      sending.current = true;
      void room.act({ t: 'answer', word: typed.current }).then((r) => {
        sending.current = false;
        if (r.ok) {
          sfx.lock();
          buzz(30);
          setNote('');
        } else no(r.why in t.why ? t.why[r.why as keyof typeof t.why] : t.why.other);
      });
      return;
    }
    const next = k === 'del' ? typed.current.slice(0, -1) : typed.current.length < MAX_LETTERS ? typed.current + k.letter : typed.current;
    if (next === typed.current || (next === ' ' && k !== 'del')) return;
    typed.current = next;
    setWord(next);
    setNote('');
    if (k !== 'del') tone(note(next.length), 0.06, { vol: 0.09 });
    void room.act({ t: 'typing', n: next.length });
  }, [mine, no, room, t]);

  if (!me || me.waiting) return <div className={css.panel}><p className={css.how}>{t.watching}</p></div>;
  const open = view.seats.filter((s) => !s.waiting && !s.locked && (s.bot || s.connected)).length;
  const letters = [...(mine ?? word)];
  return (
    <div className={css.answer}>
      <div className={css.word} data-ok={mine !== null || undefined} key={shake} data-shake={shake > 0 || undefined} dir={view.lang === 'he' ? 'rtl' : 'ltr'} style={{ ['--n' as string]: Math.max(7, letters.length) }}>
        {letters.length === 0 ? <span className={css.ghost}>{t.typeHere}</span> : letters.map((c, i) => <span key={i} className={c === ' ' ? css.gap : css.tile}>{c.toUpperCase()}</span>)}
      </div>
      <p className={css.say} role="status">
        {note_ || (mine !== null ? `${t.locked}. ${open > 0 ? fill(t.waitingMore, { n: open }) : t.allIn}` : '')}
      </p>
      {mine === null && <Keys lang={view.lang} onKey={press} />}
    </div>
  );
}
