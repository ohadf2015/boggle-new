'use client';

import { useEffect, useRef, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useLanguage } from '@/contexts/LanguageContext';
import { useHideNavigation, useRegisterHeaderAudioControl } from '@/contexts/NavigationContext';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';
import { PADS } from '@/shared/td/map';
import { TdBuildSheet } from './TdBuildSheet';
import { TdCodex } from './TdCodex';
import { TdHud } from './TdHud';
import { TdResults } from './TdResults';
import { TdTip } from './TdTip';
import { localBoard, safeLocalStorage } from './tdBoard';
import { TIPS_KEY } from './tdTips';
import type { Difficulty } from '@/shared/td/types';
import { TdWavePanel } from './TdWavePanel';
import { TdWordCard } from './TdWordCard';
import { tdArt } from './stage/tdTextures';
import type { LessonWord } from './tdQuestion';
import { useTdGame, type TdOptions } from './useTdGame';
import styles from './td.module.css';

const TdStage = dynamic(() => import('./stage/TdStage'), { ssr: false });

const bigButton = 'min-h-12 rounded-neo border-[3px] border-neo-black bg-neo-lime px-8 font-neo-display text-xl font-black uppercase text-neo-black shadow-hard active:translate-y-0.5 active:shadow-none';

function Play({ words, options, onExit }: { words: readonly LessonWord[]; options: TdOptions; onExit: () => void }) {
  const { t } = useLanguage();
  const reduced = usePrefersReducedMotion();
  const phoneGold = useRef<HTMLSpanElement>(null);
  const wideGold = useRef<HTMLSpanElement>(null);
  const [goldRef] = useState(() => ({
    get current() {
      return phoneGold.current?.offsetParent ? phoneGold.current : wideGold.current;
    },
  }));
  const g = useTdGame(words, options);
  const setInGame = useHideNavigation();
  useRegisterHeaderAudioControl(true);
  useEffect(() => {
    setInGame(true);
    return () => setInGame(false);
  }, [setInGame]);
  const over = g.view.phase === 'won' || g.view.phase === 'lost';

  return (
    <div className="relative flex h-full min-h-0 w-full flex-col gap-2 lg:flex-row lg:gap-4" data-testid="word-siege-td">
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-neo border-[3px] border-neo-black bg-neo-abyss shadow-hard">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={tdArt('terrain')} alt="" aria-hidden className="absolute inset-0 size-full scale-125 object-cover opacity-35 blur-2xl" />
        <TdStage
          key={g.run}
          game={g.game}
          controls={g.controls}
          reduced={reduced}
          label={t('wordSiegeTd.mapLabel')}
          coinTarget={goldRef}
          onEvents={g.onEvents}
          onPadTap={g.onPadTap}
          onCoin={g.onCoin}
        />
        <div className="sr-only">
          {PADS.map((p) => (
            <button key={p.id} type="button" onClick={() => g.onPadTap(p.id)}>
              {t('wordSiegeTd.padLabel', { n: p.id + 1 })}
            </button>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-x-2 top-2 lg:hidden [&_button]:pointer-events-auto">
          <TdHud hud={{ ...g.view, ...g.fx }} goldRef={phoneGold} paused={g.paused} speed={g.speed} muted={g.sfx.muted} onPause={g.togglePause} onSpeed={g.toggleSpeed} onMute={g.sfx.toggleMute} />
        </div>
        {g.fx.banner && (
          <div key={g.fx.banner.key} className="pointer-events-none absolute inset-x-0 top-12 flex justify-center lg:inset-x-auto lg:bottom-3 lg:start-3 lg:top-auto" data-testid="td-banner">
            <span className={cn('rounded-neo border-[3px] border-neo-black px-3 py-1 font-neo-display text-lg font-black uppercase shadow-hard', g.fx.banner.text === 'boss' ? 'bg-neo-red text-neo-white' : 'bg-neo-yellow text-neo-black', styles.banner)}>
              {g.fx.banner.text === 'boss' ? t('wordSiegeTd.bossArrives', { name: t(`wordSiegeTd.enemies.${g.fx.banner.boss ?? 'king'}`) }) : t('wordSiegeTd.waveBanner', { n: g.fx.banner.n })}
            </span>
          </div>
        )}
        {g.paused && !over && (
          <div className="absolute inset-0 grid place-items-center bg-neo-abyss/50">
            <button type="button" onClick={g.togglePause} className={bigButton}>{t('wordSiegeTd.resume')}</button>
          </div>
        )}
        <div
          className={cn('absolute inset-x-2 bottom-2 flex justify-center', !g.card && 'invisible', g.card && styles.cardIn)}
          aria-hidden={!g.card}
          inert={!g.card}
          data-testid="td-card-slot"
        >
          <TdWordCard card={g.card} onPick={g.pick} onReinforce={g.reinforce} />
        </div>
        {g.tips.tip && !over && <TdTip tip={g.tips.tip} holding={g.tips.holds} onDismiss={g.tips.dismiss} onSkip={g.tips.skipAll} />}
        {over && !g.result && (
          <div className="pointer-events-none absolute inset-x-0 top-1/3 flex justify-center" data-testid="td-outcome">
            <span className={cn('rounded-neo border-[3px] border-neo-black px-4 py-2 font-neo-display text-3xl font-black uppercase shadow-hard-lg', g.view.phase === 'won' ? 'bg-neo-lime text-neo-black' : 'bg-neo-red text-neo-white', styles.outcome)}>
              {t(g.view.phase === 'won' ? 'wordSiegeTd.won' : 'wordSiegeTd.lost')}
            </span>
          </div>
        )}
      </div>
      {over && g.result && <TdResults key={g.run} result={g.result} reduced={reduced} play={g.sfx.play} onAgain={g.restart} onClose={onExit} />}
      <aside className="flex shrink-0 flex-col gap-2 lg:min-h-0 lg:w-[360px] lg:gap-3">
        <div className="hidden lg:block">
          <TdHud hud={{ ...g.view, ...g.fx }} goldRef={wideGold} paused={g.paused} speed={g.speed} muted={g.sfx.muted} onPause={g.togglePause} onSpeed={g.toggleSpeed} onMute={g.sfx.toggleMute} />
        </div>
        {g.selected !== null ? (
          <TdBuildSheet
            key={g.selected}
            pad={g.selected}
            towers={g.view.towers}
            tower={g.tower}
            stats={g.stats}
            gold={g.view.gold}
            words={words}
            runeChoices={g.runeChoices}
            buildCost={g.buildCost}
            upgradeCost={g.upgradeCost}
            sellValue={g.sellValue}
            honeCost={g.honeCost}
            onHone={g.hone}
            onBuild={g.build}
            onUpgrade={g.upgrade}
            onInscribe={g.inscribe}
            onSell={g.sell}
            onClose={g.closeSheet}
          />
        ) : (
          <TdWavePanel
            preview={g.view.preview}
            ward={g.view.ward}
            words={words}
            offer={g.view.offer}
            nextWaveIn={g.view.nextWaveIn}
            earlyBonus={g.view.earlyBonus}
            meter={g.view.meter}
            locked={g.view.locked}
            strikeReady={g.view.strikeReady && words.length >= 3 && !g.card}
            highlight={g.tips.tip && 'ui' in g.tips.tip.target ? g.tips.tip.target.ui : null}
            onCallWave={g.callWave}
            onStrike={g.strike}
            onTakeBoon={g.takeBoon}
          />
        )}
        <p className="hidden text-sm font-bold text-neo-cream lg:block">{t('wordSiegeTd.tapPad')}</p>
        <button type="button" onClick={g.tips.replay} className="flex items-center gap-1 self-start text-xs font-bold text-neo-cream underline" data-testid="td-replay-tips">
          <Lightbulb className="size-3.5" aria-hidden />
          {t('wordSiegeTd.tips.replay')}
        </button>
        <TdCodex wave={Math.max(1, g.view.wave)} gold={g.view.gold} plan={g.game.current.plan} />
      </aside>
    </div>
  );
}

/** Word Siege, solo: a tower defence where knowing the lesson words breaks the enemy's wards. */
const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];

/** A first-timer (no runs and no tips seen on this device) starts on easy. */
function isFirstTime(): boolean {
  const store = safeLocalStorage();
  try {
    return localBoard(store).list().length === 0 && !store?.getItem(TIPS_KEY);
  } catch {
    return true;
  }
}

export function WordSiegeTD({ words, seed, startWave, difficulty: forced, debug }: { words: readonly LessonWord[] } & TdOptions) {
  const { t } = useLanguage();
  const [playing, setPlaying] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>(forced ?? 'normal');
  useEffect(() => {
    if (!forced && isFirstTime()) setDifficulty('easy');
  }, [forced]);
  if (playing) return <Play words={words} options={{ seed, startWave, difficulty, debug }} onExit={() => setPlaying(false)} />;
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-4 text-center text-neo-cream" data-testid="word-siege-td-intro">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={tdArt('arrow-3')} alt="" className="h-32 w-auto drop-shadow-[0_8px_0_rgb(var(--neo-black)/0.4)]" />
      <h2 className="font-neo-display text-4xl font-black uppercase">{t('wordSiegeTd.title')}</h2>
      <p className="max-w-md text-base font-bold">{t('wordSiegeTd.intro')}</p>
      <div role="radiogroup" aria-label={t('wordSiegeTd.difficulty.title')} className="grid w-full max-w-md grid-cols-3 gap-2" data-testid="td-difficulty">
        {DIFFICULTIES.map((d) => (
          <button
            key={d}
            type="button"
            role="radio"
            aria-checked={difficulty === d}
            onClick={() => setDifficulty(d)}
            data-testid={`td-difficulty-${d}`}
            className={cn('flex flex-col items-center gap-0.5 rounded-neo border-[3px] border-neo-black px-1.5 py-2 text-neo-black shadow-hard-sm', difficulty === d ? 'bg-neo-yellow' : 'bg-neo-cream opacity-80')}
          >
            <span className="font-neo-display text-base font-black uppercase">{t(`wordSiegeTd.difficulty.${d}`)}</span>
            <span className="text-[11px] font-bold leading-tight">{t(`wordSiegeTd.difficulty.${d}Blurb`)}</span>
          </button>
        ))}
      </div>
      <button type="button" onClick={() => setPlaying(true)} className={bigButton} data-testid="td-start">
        {t('wordSiegeTd.start')}
      </button>
    </div>
  );
}
