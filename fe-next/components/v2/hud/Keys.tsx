'use client';
import { useEffect, useRef } from 'react';
import type { V2Lang } from '@/shared/v2/types';
import { useStrings } from '../strings';
import { buzz, sfx } from '../sound';
import css from '../v2.module.css';
import { Icon } from './icons';

const ROWS: Record<V2Lang, string[]> = {
  en: ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'],
  he: ['קראטוןםפ', 'שדגכעיחלךף', 'זסבהנמצתץ'],
};
/** The Hebrew letter printed on each key, for people whose keyboard is set to English. */
const HE_KEYS: Record<string, string> = {
  KeyE: 'ק', KeyR: 'ר', KeyT: 'א', KeyY: 'ט', KeyU: 'ו', KeyI: 'ן', KeyO: 'ם', KeyP: 'פ', KeyA: 'ש', KeyS: 'ד', KeyD: 'ג', KeyF: 'כ', KeyG: 'ע',
  KeyH: 'י', KeyJ: 'ח', KeyK: 'ל', KeyL: 'ך', Semicolon: 'ף', KeyZ: 'ז', KeyX: 'ס', KeyC: 'ב', KeyV: 'ה', KeyB: 'נ', KeyN: 'מ', KeyM: 'צ', Comma: 'ת', Period: 'ץ',
};

export type KeyPress = { letter: string } | 'del' | 'go';
/** Boards also know a cursor, and how to let go of everything. */
export type BoardKey = KeyPress | 'clear' | { step: readonly [number, number] };

/** What one press on a real keyboard means, or null for keys that are none of our business. */
export function readKey(e: Pick<KeyboardEvent, 'key' | 'code' | 'ctrlKey' | 'metaKey' | 'altKey'>, lang: V2Lang): KeyPress | null {
  if (e.ctrlKey || e.metaKey || e.altKey) return null;
  if (e.key === 'Backspace') return 'del';
  if (e.key === 'Enter') return 'go';
  if (e.key === ' ') return { letter: ' ' };
  if (lang === 'he') {
    if (/^[א-ת]$/.test(e.key)) return { letter: e.key };
    return HE_KEYS[e.code] ? { letter: HE_KEYS[e.code] } : null;
  }
  return /^[a-z]$/i.test(e.key) ? { letter: e.key.toUpperCase() } : null;
}

export function Keys({ lang, onKey }: { lang: V2Lang; onKey: (k: KeyPress) => void }) {
  const t = useStrings();
  const fn = useRef(onKey);
  useEffect(() => {
    fn.current = onKey;
  });
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      const k = readKey(e, lang);
      // Enter and space on a focused button belong to that button.
      if (!k || (e.target instanceof HTMLElement && e.target.closest('button,input') && (k === 'go' || e.key === ' '))) return;
      e.preventDefault();
      fn.current(k);
    };
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, [lang]);

  // Down, not click: fast thumbs overlap, and a click waits for the finger to lift.
  const key = (k: KeyPress, label: string, face: React.ReactNode, cls = css.key) => (
    <button
      key={label}
      type="button"
      className={cls}
      aria-label={label}
      onPointerDown={(e) => { e.preventDefault(); (k === 'del' ? sfx.del : sfx.key)(); buzz(6); onKey(k); }}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onKey(k); } }}
    >
      {face}
    </button>
  );
  const rows = ROWS[lang];
  return (
    <div className={css.keys} dir="ltr" data-lang={lang}>
      {rows.map((r, i) => (
        <div key={r} className={css.keyRow}>
          {[...r].map((c) => key({ letter: c }, c, c))}
          {i === 2 && key('del', t.erase, <Icon name="del" />, css.keyDel)}
        </div>
      ))}
      <div className={css.keyRow}>
        {key({ letter: ' ' }, t.space, '', css.keySpace)}
        {key('go', t.lockIn, t.lockIn, css.keyGo)}
      </div>
    </div>
  );
}
