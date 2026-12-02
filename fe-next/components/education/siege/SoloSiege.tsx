'use client';

import { useEffect, useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import { triggerHaptic } from '@/utils/hapticFeedback';
import { emitMascotEvent } from '@/lib/blast/mascotBus';
import { createSiege, shoot, tick, toView, type SiegeState } from '@/shared/siege/engine';
import { SiegeBattlefield } from './SiegeBattlefield';
import { SiegeOutcome } from './SiegeOutcome';

const clock = () => Date.now();

export interface SiegeWord {
  word: string;
  meaning: string;
}

const ROUND_SECONDS = 90;
const STRIKE_EVERY = 3;

function question(words: readonly SiegeWord[], turn: number) {
  const answer = words[(turn * 7) % words.length]!;
  const others = [1, 2].map((n) => words[(turn * 7 + n * 3) % words.length]!.word);
  const choices = [answer.word, ...others];
  const shift = turn % 3;
  return { answer, choices: [...choices.slice(shift), ...choices.slice(0, shift)] };
}

/** Practice at home: the right word for the meaning fires the cannon; three in a row calls a freeze strike. */
export function SoloSiege({ words }: { words: readonly SiegeWord[] }) {
  const { t } = useLanguage();
  const [siege, setSiege] = useState<SiegeState | null>(null);
  const [turn, setTurn] = useState(0);
  const [streak, setStreak] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const fighting = siege?.status === 'fighting';
  const q = useMemo(() => question(words, turn), [words, turn]);

  useEffect(() => {
    if (!fighting) return undefined;
    const timer = setInterval(() => setSiege((s) => (s ? tick(s, Date.now()) : s)), 1000);
    return () => clearInterval(timer);
  }, [fighting]);

  const start = () => {
    const now = Date.now();
    setSiege(createSiege({ seed: String(now), students: 2, roundSeconds: ROUND_SECONDS, now }));
    setStreak(0);
    setWrong(null);
  };

  const pick = (choice: string) => {
    if (!siege || !fighting) return;
    if (choice !== q.answer.word) {
      setWrong(choice);
      setStreak(0);
      triggerHaptic('error');
      emitMascotEvent({ kind: 'word-rejected' });
      return;
    }
    const next = streak + 1;
    const strike = next % STRIKE_EVERY === 0;
    // Nothing on the field yet is not a miss: keep the question until there is a target.
    const fired = shoot(siege, { username: 'you', word: choice, fromLesson: strike, now: clock() });
    if (!fired.shot) return;
    setSiege(fired.state);
    setStreak(next);
    setWrong(null);
    setTurn((n) => n + 1);
    triggerHaptic('success');
    emitMascotEvent(strike ? { kind: 'combo-milestone', level: next } : { kind: 'word-submitted', wordLength: [...choice].length, gemLetterUsed: false });
  };

  if (!siege) {
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-center">
        <p className="max-w-sm text-base font-bold">{t('wordSiege.soloHow')}</p>
        <button type="button" onClick={start} className="min-h-12 rounded-neo border-[3px] border-neo-black bg-neo-lime px-8 font-neo-display text-xl font-black uppercase text-neo-black shadow-hard active:translate-y-0.5">
          {t('wordSiege.start')}
        </button>
      </div>
    );
  }

  const view = toView(siege, siege.lastTickAt);
  return (
    <div data-testid="solo-siege" className="relative flex w-full flex-col gap-3">
      <SiegeBattlefield view={view} showAim={false} />
      <p className="rounded-neo border-[3px] border-neo-black bg-neo-cream p-3 text-center text-lg font-bold text-neo-black" data-testid="siege-meaning">
        {q.answer.meaning}
      </p>
      <div className="grid grid-cols-3 gap-2">
        {q.choices.map((choice) => (
          <button key={`${turn}-${choice}`} type="button" onClick={() => pick(choice)} className={cn('min-h-14 break-words rounded-neo border-[3px] border-neo-black px-1 font-neo-display text-base font-black text-neo-black shadow-hard active:translate-y-0.5', wrong === choice ? 'bg-neo-pink' : 'bg-neo-cyan')}>
            {choice}
          </button>
        ))}
      </div>
      {view.status !== 'fighting' && (
        <>
          <SiegeOutcome status={view.status} killed={view.killed} />
          <button type="button" onClick={start} className="relative z-50 mx-auto min-h-12 rounded-neo border-[3px] border-neo-black bg-neo-lime px-8 font-neo-display text-lg font-black uppercase text-neo-black shadow-hard">
            {t('wordSiege.playAgain')}
          </button>
        </>
      )}
    </div>
  );
}
