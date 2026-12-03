'use client';

import Link from 'next/link';
import { WordSiegeTD } from '@/components/towerDefence/WordSiegeTD';
import { SAMPLE_WORDS } from '@/components/towerDefence/sampleWords';
import PartyChaos from '@/components/party/PartyChaos';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { emitMascotEvent } from '@/lib/blast/mascotBus';
import type { MascotEvent } from '@/lib/blast/mascotState';

const GAGS: Array<[string, MascotEvent]> = [
  ['Duck hop', { kind: 'word-submitted', wordLength: 4, gemLetterUsed: false }],
  ['Rocket launch', { kind: 'word-submitted', wordLength: 7, gemLetterUsed: false }],
  ['Screen splat', { kind: 'word-rejected' }],
  ['Stampede', { kind: 'combo-milestone', level: 5 }],
];

const button = 'min-h-11 rounded-neo border-[3px] border-neo-black bg-neo-cream px-3 font-neo-display text-sm font-black uppercase text-neo-black shadow-hard active:translate-y-0.5';

/** Internal beta bench (English only, like the rest of admin). */
export function GameLabClient() {
  const { language } = useLanguage();
  const { isAdmin } = useAuth();
  return (
    <main dir={language === 'he' ? 'rtl' : 'ltr'} className="mx-auto flex w-full max-w-6xl flex-col gap-5 p-4 text-neo-cream">
      <h1 className="font-neo-display text-3xl font-black uppercase">Game lab (beta)</h1>
      <section className="flex flex-col gap-2">
        <h2 className="font-neo-display text-xl font-black">Word Siege, solo tower defence</h2>
        <div className="h-[min(88dvh,860px)]">
          <WordSiegeTD words={SAMPLE_WORDS} />
        </div>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="font-neo-display text-xl font-black">Party gags (also play over every game for admins)</h2>
        <div className="flex flex-wrap gap-2">
          {GAGS.map(([label, event]) => (
            <button key={label} type="button" className={button} onClick={() => emitMascotEvent(event)}>{label}</button>
          ))}
        </div>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="font-neo-display text-xl font-black">Class game</h2>
        <p className="text-sm">Host a live game and pick the Word Siege card (only admins see it). Rehearsal bots fire the cannons.</p>
        <Link href={`/${language}/education/classroom-game`} className={`${button} inline-flex w-fit items-center`}>Open classroom game</Link>
      </section>
      {/* The app-wide gate already mounts the layer for admins; local dev previews have no admin profile. */}
      {!isAdmin && <PartyChaos />}
    </main>
  );
}
