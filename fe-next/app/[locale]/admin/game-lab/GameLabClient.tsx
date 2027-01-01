'use client';

import Link from 'next/link';
import { WordSiegeTD } from '@/components/towerDefence/WordSiegeTD';
import { ExamUsage } from '@/components/exams/ExamUsage';
import { SAMPLE_WORDS } from '@/components/towerDefence/sampleWords';
import { useLanguage } from '@/contexts/LanguageContext';

const button = 'min-h-11 rounded-neo border-[3px] border-neo-black bg-neo-cream px-3 font-neo-display text-sm font-black uppercase text-neo-black shadow-hard active:translate-y-0.5';

/** Internal beta bench (English only, like the rest of admin). */
export function GameLabClient() {
  const { language, t } = useLanguage();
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
        <h2 className="font-neo-display text-xl font-black">{t('examTrainer.title')}</h2>
        <p className="text-sm">{t('examTrainer.labText')}</p>
        <ExamUsage />
        <Link href={`/${language}/admin/game-lab/exams`} className={`${button} inline-flex w-fit items-center`}>{t('examTrainer.open')}</Link>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="font-neo-display text-xl font-black">Class game</h2>
        <p className="text-sm">Host a live game and pick the Word Siege card (only admins see it). Rehearsal bots fire the cannons.</p>
        <Link href={`/${language}/education/classroom-game`} className={`${button} inline-flex w-fit items-center`}>Open classroom game</Link>
      </section>
    </main>
  );
}
