'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LOOK_COLORS, LOOK_HATS, type Action, type DailyGame, type Fx, type GameId, type HelloReply, type Look, type Result, type RoomView, type V2Lang } from '@/shared/v2/types';
import { RARE_HATS } from './hud/gifts';
import type { Dial, Link } from './link/link';

export type RoomStatus = 'joining' | 'in' | 'lost' | 'full' | 'busy' | 'stuck' | 'moved' | 'refused';

const ME = 'lexiclash-v2-me';
/** After this long with no room, say so instead of "loading". */
const STUCK_MS = 12_000;
interface Me { device: string; name: string; look: Look }

const pickOne = (n: number) => Math.floor(Math.random() * n);

/** Who I am on this phone, remembered between visits. */
function readMe(names: readonly string[]): Me {
  try {
    const m = JSON.parse(localStorage.getItem(ME) ?? '') as Me;
    if (m.device && m.name && m.look) return m;
  } catch {
    /* first visit, or storage is off */
  }
  const me = {
    device: Array.from({ length: 20 }, () => pickOne(36).toString(36)).join(''),
    name: names[pickOne(names.length)],
    look: { color: pickOne(LOOK_COLORS), hat: 1 + pickOne(LOOK_HATS - 1 - RARE_HATS.length) },
  };
  saveMe(me);
  return me;
}
function saveMe(me: Me): void {
  try {
    localStorage.setItem(ME, JSON.stringify(me));
  } catch {
    /* it lasts until the page closes */
  }
}

export interface RoomApi {
  view: RoomView | null;
  status: RoomStatus;
  /** The code we came with had nobody in it. */
  reopened: boolean;
  /** Server time now, ms. */
  clock: () => number;
  act: (a: Action) => Promise<Result>;
  goTo: (code: string) => Promise<HelloReply>;
  /** Dial again from the start. */
  retry: () => void;
  dress: (name: string, look: Look) => void;
  onFx: (fn: (f: Fx[], me: string) => void) => () => void;
}

export function useRoom(dial: Dial, start: { code: string; daily?: DailyGame; game?: GameId; lang: V2Lang; names: readonly string[] }): RoomApi {
  const [view, setView] = useState<RoomView | null>(null);
  const [status, setStatus] = useState<RoomStatus>('joining');
  const [reopened, setReopened] = useState(false);
  const [tries, setTries] = useState(0);
  const link = useRef<Link | null>(null);
  const me = useRef<Me | null>(null);
  const code = useRef(start.code);
  const you = useRef('');
  const ahead = useRef<number | null>(null);
  const listeners = useRef(new Set<(f: Fx[], me: string) => void>());
  const { lang, names, daily, game } = start;

  const take = useCallback((v: RoomView) => {
    // The message with the least delay gives the best idea of the server's clock.
    const seen = v.now - Date.now();
    ahead.current = ahead.current === null ? seen : Math.max(seen, ahead.current - 2);
    you.current = v.you;
    if (!v.daily && code.current !== v.code) {
      code.current = v.code;
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('r', v.code);
        window.history.replaceState(window.history.state, '', url);
      } catch {
        /* a frame that may not touch its address: the invite button still has the code */
      }
    }
    setView(v);
  }, []);

  const hello = useCallback(async (to: string, seated = false): Promise<HelloReply> => {
    const l = link.current;
    if (!l || !me.current) return { ok: false, why: 'gone' };
    const r = await l.hello({ code: to || undefined, daily, name: me.current.name, look: me.current.look, lang });
    if (l !== link.current) return r;
    if (r.ok) {
      take(r.view);
      setReopened(r.reopened);
      setStatus('in');
      // Somebody else's room keeps the game they picked.
      if (game && !to && !daily && r.view.next !== game) void l.act({ t: 'game', game });
    } else if (!seated) setStatus(r.why === 'full' || r.why === 'busy' ? r.why : 'stuck');
    return r;
  }, [lang, take, daily, game]);

  useEffect(() => {
    me.current ??= readMe(names);
    let again = false;
    const l = dial(me.current.device, {
      up: () => {
        ahead.current = null;
        void hello(code.current).then(() => {
          // Coming back to a room the server forgot in a restart is a fresh start, not news to report.
          if (again) setReopened(false);
          again = true;
        });
      },
      down: () => setStatus((s) => (s === 'in' ? 'lost' : s)),
      refused: () => setStatus('refused'),
      view: take,
      fx: (f) => listeners.current.forEach((fn) => fn(f, you.current)),
      moved: () => setStatus('moved'),
    });
    link.current = l;
    const slow = setTimeout(() => setStatus((s) => (s === 'joining' ? 'stuck' : s)), STUCK_MS);
    return () => {
      clearTimeout(slow);
      link.current = null;
      l.close();
    };
  }, [dial, hello, names, take, tries]);

  // The same function for as long as the room is open, so listeners stay on between updates.
  const clock = useCallback(() => Date.now() + (ahead.current ?? 0), []);
  const onFx = useCallback((fn: (f: Fx[], me: string) => void) => {
    listeners.current.add(fn);
    return () => { listeners.current.delete(fn); };
  }, []);

  return useMemo(() => ({
    view,
    status,
    reopened,
    clock,
    act: (a) => link.current?.act(a) ?? Promise.resolve({ ok: false, why: 'gone' }),
    // In a room already: a code that does not work leaves me where I am.
    goTo: (to) => hello(to, status === 'in'),
    retry: () => {
      setStatus('joining');
      setTries((n) => n + 1);
    },
    dress: (name, look) => {
      if (!me.current) return;
      me.current = { ...me.current, name: name.trim() || me.current.name, look };
      saveMe(me.current);
      void link.current?.act({ t: 'look', look });
      void link.current?.act({ t: 'name', name: me.current.name });
    },
    onFx,
  }), [view, status, reopened, hello, onFx, clock]);
}
