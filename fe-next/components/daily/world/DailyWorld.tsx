'use client';

import { useEffect, useLayoutEffect, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { Check, Lock, Play, RotateCw, Timer, X } from 'lucide-react';
import { useHaptics } from '@/hooks/useHaptics';
import { useSoundEffects } from '@/contexts/SoundEffectsContext';
import { pickEventTheme } from '@/components/home-preview/event/eventThemes';
import { useHolidayLook } from '@/components/home-preview/event/holidayLook';
import type { DailyModeId } from '@/lib/dailyModes';
import { StreakFlame } from '@/components/streak/StreakFlame';
import { getSecondsUntilNextDaily } from '@/utils/dailyChallenge/dateUtils';
import { formatTimeHHMMSS } from '@/shared/utils/timeFormatting';
import { dropWipe, takeWorldArrival, type WorldArrival } from './arrival';
import styles from './world.module.css';

type T = (key: string, params?: Record<string, string | number>) => string;

export interface WorldMode {
  id: DailyModeId;
  title: string;
  art: string;
  accent: 'orange' | 'yellow' | 'cyan' | 'purple';
  /** Bonus game: never needed to clear the day. */
  optional: boolean;
  /** A game people have not met yet: tagged until it is played. */
  isNew?: boolean;
  /** `next` is the one to play now; `lost` is a failed hunt waiting for its retry. */
  state: 'done' | 'next' | 'lost' | 'todo';
  /** Today's result as this device knows it, already formatted; null when unknown. */
  score: string | null;
  busy: boolean;
  onPlay: () => void;
}

export interface DailyWorldProps {
  lang: string;
  t: T;
  animate: boolean;
  /** Today's puzzle day (YYYY-MM-DD). */
  day: string;
  /** Every source of played-state has resolved. */
  ready: boolean;
  /** Today's games in play order. */
  modes: readonly WorldMode[];
  streak: { loading: boolean; current: number; nextChest: { days: number; coins: number } | null };
  /** Required games done today. */
  progress: { done: number; total: number };
  /** Today's chest at the end of the trail: shut, ready to open (tap opens it), or open with what it paid. */
  chest?: { state: 'guest' | 'locked' | 'ready' | 'opened'; coins?: number; onOpen?: () => void };
}

type Spots = readonly (readonly [number, number])[];
/**
 * Stop centres in % of the map, keyed by stop count (games + the day prize, which is last):
 * a climbing zigzag on a phone, a rolling coastline on a wide screen. With the
 * day cleared the mascot stands on the prize, so `tallCleared` sits it lower to
 * keep it clear of the header pills.
 */
const LAYOUTS: Record<number, { tall: Spots; tallCleared: Spots; wide: Spots }> = {
  4: {
    tall: [[26, 86], [72, 64], [28, 41], [62, 15]],
    tallCleared: [[26, 86], [72, 64], [28, 41], [62, 22]],
    wide: [[11, 64], [37, 36], [63, 66], [89, 40]],
  },
  5: {
    tall: [[26, 88], [72, 71], [28, 54], [72, 37], [38, 14]],
    tallCleared: [[26, 88], [72, 71], [28, 54], [72, 37], [38, 22]],
    wide: [[9, 64], [29, 36], [50, 66], [71, 36], [91, 60]],
  },
};
const LAND_AT_MS = 720;
const GIVE_UP_MS = 1500;
const SPARKS = [[-34, -18], [36, -14], [-22, 14], [26, 16], [0, -30]];
/** Sun glints on the sea, in % of the map, each on its own beat. */
const GLINTS = [[12, 30, 0], [88, 18, 1.1], [56, 46, 2.2], [10, 72, 0.6], [90, 84, 1.7]];

function trailPath(spots: Spots, upTo: number): string {
  return spots.slice(0, upTo).map(([x, y], i) => {
    if (i === 0) return `M ${x} ${y}`;
    const [px, py] = spots[i - 1];
    const mid = (py + y) / 2;
    return `C ${px} ${mid} ${x} ${mid} ${x} ${y}`;
  }).join(' ');
}

function Trail({ spots, done, className, march = '' }: { spots: Spots; done: number; className: string; march?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}>
      <path d={trailPath(spots, spots.length)} fill="none" className={`stroke-neo-cream ${march}`} strokeWidth={5} strokeDasharray="2 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      {done > 1 ? <path d={trailPath(spots, done)} fill="none" className="stroke-neo-black" strokeWidth={7} strokeLinecap="round" vectorEffect="non-scaling-stroke" /> : null}
    </svg>
  );
}

function ResetIn() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    setLeft(getSecondsUntilNextDaily());
    const id = setInterval(() => setLeft(getSecondsUntilNextDaily()), 1000);
    return () => clearInterval(id);
  }, []);
  return <span data-testid="countdown-timer" className="tabular-nums">{left === null ? '--:--:--' : formatTimeHHMMSS(left)}</span>;
}

/** The daily hub's map: today's games as islands in play order, the mascot on the next one, the day prize at the end, and one button to play. */
export function DailyWorld({ lang, t, animate, day, ready, modes, streak, progress, chest }: DailyWorldProps) {
  const haptics = useHaptics();
  const { playSound } = useSoundEffects();
  const rtl = lang === 'he';
  const holiday = useHolidayLook(lang, t);
  const primary = ready ? modes.find((m) => m.state === 'next' || m.state === 'lost') ?? null : null;
  // The mascot stands on the game to play; with the day cleared it stands at the prize.
  const mascotAt = !ready ? -1 : primary ? modes.indexOf(primary) : modes.length;

  // The note is read before the first paint so the poster colour is already over the map; with motion off it is still used up.
  const [note, setNote] = useState<WorldArrival | null>(null);
  useLayoutEffect(() => {
    const arrived = takeWorldArrival();
    dropWipe();
    const still = !animate || (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (arrived && !still) setNote(arrived);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  }, []);
  const [landed, setLanded] = useState(false);
  const landing = note !== null && !landed;

  useEffect(() => {
    if (!note || landed) return undefined;
    if (!ready) {
      const giveUp = setTimeout(() => setNote(null), GIVE_UP_MS);
      return () => clearTimeout(giveUp);
    }
    const touch = setTimeout(() => {
      void haptics.success();
      void playSound('mascotCheer', { requiresGameActive: false });
    }, LAND_AT_MS);
    const settle = setTimeout(() => setLanded(true), LAND_AT_MS + 700);
    return () => {
      clearTimeout(touch);
      clearTimeout(settle);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- haptics/playSound identities change with settings; the landing plays once
  }, [note, ready, landed]);

  const art = note?.art ?? holiday?.art ?? pickEventTheme(day).art;
  const layout = LAYOUTS[modes.length + 1] ?? LAYOUTS[5];
  const tall = mascotAt === modes.length ? layout.tallCleared : layout.tall;
  const spotStyle = (i: number): CSSProperties => {
    const [x, y] = tall[i];
    const [lx, ly] = layout.wide[i];
    return { '--x': `${rtl ? 100 - x : x}%`, '--y': `${y}%`, '--lx': `${rtl ? 100 - lx : lx}%`, '--ly': `${ly}%` } as CSSProperties;
  };
  const mirror = (spots: Spots) => (rtl ? spots.map(([x, y]) => [100 - x, y] as const) : spots);
  const walked = mascotAt + 1;

  const mascot = (
    <span className="pointer-events-none absolute bottom-[62%] left-1/2 z-10 block h-[84px] -translate-x-1/2 [@media(max-height:740px)]:h-[54px] lg:h-[140px]">
      {/* eslint-disable-next-line @next/next/no-img-element -- the day's keyed costume, the same file the home poster shows */}
      <img data-testid="world-mascot" src={art} alt="" width={520} height={520} decoding="async" className={`h-full w-auto max-w-none drop-shadow-[0_4px_0_rgba(0,0,0,0.85)] ${landing ? styles.land : animate ? styles.bob : ''}`} />
      {landing ? SPARKS.map(([sx, sy], k) => (
        <span key={k} aria-hidden="true" className={`absolute bottom-0 left-1/2 h-2 w-2 rounded-full bg-neo-cream opacity-0 ${styles.spark}`} style={{ '--sx': `${sx}px`, '--sy': `${sy}px` } as CSSProperties} />
      )) : null}
    </span>
  );
  const chestState = ready ? chest?.state ?? 'locked' : 'locked';
  const chestImg = (
    <span className="relative mx-auto block w-[78%]">
      {/* eslint-disable-next-line @next/next/no-img-element -- chest sprites the streak card already ships */}
      <img
        src={chestState === 'opened' ? '/mascot/streak-chest-open-nobg.webp' : '/mascot/streak-chest-closed-nobg.webp'}
        alt=""
        width={96}
        height={96}
        loading="lazy"
        decoding="async"
        className={`h-auto w-full ${chestState === 'locked' ? 'grayscale-[0.6]' : ''} ${animate && chestState === 'ready' ? styles.rattle : ''}`}
      />
      {chestState === 'locked' ? (
        <span aria-hidden="true" className="absolute -bottom-1 -end-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-neo-black bg-neo-cream">
          <Lock className="h-3.5 w-3.5" strokeWidth={3} />
        </span>
      ) : null}
    </span>
  );
  const LABEL = 'mx-auto -mt-2 block w-max max-w-[150%] rounded-lg bg-neo-black px-2 py-1 text-center font-neo-display text-xs font-bold leading-tight text-neo-cream lg:text-base';

  return (
    <section
      aria-label={t('daily.hub.progressLabel')}
      data-testid="daily-world"
      data-state={ready ? 'ready' : 'pending'}
      data-arrival={landing ? 'landing' : 'none'}
      className={`relative isolate flex h-[calc(100svh_-_env(safe-area-inset-top,0px)_-_var(--header-height-mobile)_-_var(--bottom-stack-height,64px)_-_24px)] max-h-[720px] min-h-[440px] w-full flex-col overflow-hidden rounded-[28px] border-[3px] border-neo-black bg-neo-cyan text-neo-black ${styles.skin} lg:h-[calc(100svh-190px)] lg:max-h-[900px] lg:min-h-[520px] lg:w-[min(calc(100vw-48px),1480px)]`}
    >
      <span aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 ${styles.sea}`} />
      {animate ? (
        <>
          <span aria-hidden="true" className={`pointer-events-none absolute left-0 top-[18%] -z-10 h-5 w-16 rounded-full bg-neo-cream/80 ${styles.cloud}`} />
          <span aria-hidden="true" className={`pointer-events-none absolute left-0 top-[52%] -z-10 h-4 w-12 rounded-full bg-neo-cream/60 ${styles.cloud}`} style={{ animationDelay: '-13s' }} />
          {[[14, 58], [70, 22], [46, 40], [86, 80]].map(([x, y], i) => (
            <span key={i} aria-hidden="true" className={`pointer-events-none absolute -z-10 h-1 w-7 rounded-full bg-neo-cream/70 ${styles.wave}`} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * -1.4}s` }} />
          ))}
          {GLINTS.map(([x, y, d], i) => (
            <span key={`g${i}`} data-testid="world-glint" aria-hidden="true" className={`pointer-events-none absolute -z-10 h-3.5 w-3.5 bg-neo-cream [clip-path:polygon(50%_0,62%_38%,100%_50%,62%_62%,50%_100%,38%_62%,0_50%,38%_38%)] ${styles.glint}`} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }} />
          ))}
        </>
      ) : null}

      <div className="relative z-20 flex items-start justify-between gap-2 p-3 font-neo-display text-xs font-bold leading-none text-neo-cream lg:p-4 lg:text-sm">
        <p data-testid="daily-missions-header" className="flex min-h-8 items-center gap-2 rounded-xl bg-neo-black px-2.5 py-1.5">
          <span data-testid="xp-progress-bar" role="progressbar" aria-label={t('daily.hub.progressLabel')} aria-valuenow={ready ? progress.done : 0} aria-valuemin={0} aria-valuemax={progress.total} aria-busy={!ready} className="text-neo-lime">{ready ? `${progress.done}/${progress.total}` : ''}</span>
          <Timer className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
          <span className="sr-only">{t('daily.nextQuestsIn')}</span>
          <ResetIn />
        </p>
        {streak.loading ? null : (
          <p data-testid="world-streak" className="flex min-h-8 min-w-0 items-center gap-1.5 rounded-xl bg-neo-black px-2.5 py-1.5">
            <StreakFlame days={streak.current} size={18} mood="happy" animated={animate} className="shrink-0" />
            <span className="shrink-0 text-neo-yellow">{streak.current}</span>
            {streak.nextChest ? <span className="line-clamp-2 min-w-0 font-sans text-[11px] font-bold leading-[1.15] text-neo-cream/80 lg:text-xs">{t('daily.world.nextChest', { day: streak.nextChest.days, coins: streak.nextChest.coins })}</span> : null}
          </p>
        )}
      </div>

      <div data-testid="secondary-modes" className="relative mx-3 mt-6 min-h-0 flex-1 lg:mx-12 lg:mt-10">
        <Trail spots={mirror(tall)} done={walked} className="lg:hidden" march={animate ? styles.march : ''} />
        <Trail spots={mirror(layout.wide)} done={walked} className="hidden lg:block" march={animate ? styles.march : ''} />

        {note && !landed ? (
          <span data-testid="world-cover" aria-hidden="true" className={`pointer-events-none absolute z-30 h-10 w-10 rounded-full ${note.bg} ${styles.spot} ${styles.cover} ${ready ? styles.shrink : ''}`} style={spotStyle(Math.max(0, mascotAt))} />
        ) : null}

        {modes.map((mode, i) => {
          const state = ready ? mode.state : 'pending';
          const here = i === mascotAt;
          const done = state === 'done';
          const island = done ? 'island-past' : here ? 'island-today' : 'island-future';
          return (
            <div
              key={mode.id}
              data-testid="world-stop"
              data-stop={mode.id}
              data-state={state}
              className={`absolute ${here ? 'z-20 w-[122px] lg:w-[200px]' : 'z-10 w-[100px] lg:w-[160px]'} -translate-x-1/2 -translate-y-1/2 ${styles.spot}`}
              style={spotStyle(i)}
            >
              <div data-testid={here ? undefined : `compact-row-${mode.accent}`} data-mode={here ? undefined : mode.id} data-state={state} className={`relative ${animate ? styles.rise : ''}`} style={animate ? { animationDelay: `${i * 70}ms` } : undefined}>
                {here && animate ? <span aria-hidden="true" className={`absolute inset-x-[-10%] top-[-10%] aspect-square rounded-full border-4 border-neo-cream ${styles.ping}`} /> : null}
                {here ? mascot : null}
                <button
                  type="button"
                  disabled={!ready || mode.busy}
                  onClick={() => {
                    void haptics.tap();
                    mode.onPlay();
                  }}
                  data-drift={animate && !here ? '' : undefined}
                  className={`group relative block w-full text-neo-black focus-visible:outline-hidden ${animate && !here ? styles.drift : ''}`}
                  style={animate && !here ? { animationDelay: `${-i * 0.9}s` } : undefined}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- three small keyed sprites shared by every stop */}
                  <img src={`/daily/world/${island}.webp`} alt="" width={300} height={266} decoding="async" className={`h-auto w-full drop-shadow-[0_5px_0_rgba(0,0,0,0.85)] transition-transform group-hover:-translate-y-1 group-focus-visible:-translate-y-1 ${here && landing && ready ? styles.thunk : ''}`} />
                  <span data-testid={`mode-row-art-${mode.id}`} data-art-url={mode.art} className={`absolute ${here ? '-start-4 top-[34%]' : '-start-1 top-[-14%]'} block h-11 w-11 -rotate-6 rounded-xl border-2 border-neo-black bg-neo-navy shadow-[0_3px_0_0] shadow-neo-black lg:h-16 lg:w-16`}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- the mode's own art, the same file every daily surface shows */}
                    <img src={mode.art} alt="" width={96} height={96} loading="lazy" decoding="async" className="h-full w-full rounded-[10px] object-cover" />
                    {done ? (
                      <span data-testid={`${mode.accent}-done-badge`} className={`absolute -bottom-2 -end-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-neo-black bg-neo-lime shadow-hard-xs ${animate ? styles.stamp : ''}`}>
                        <Check className="h-3.5 w-3.5" strokeWidth={4} aria-hidden="true" />
                      </span>
                    ) : null}
                    {state === 'lost' ? (
                      <span data-testid="lost-badge" className="absolute -bottom-2 -end-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-neo-black bg-neo-pink">
                        <X className="h-3.5 w-3.5" strokeWidth={4} aria-hidden="true" />
                      </span>
                    ) : null}
                  </span>
                  {mode.optional && !done ? <span className="absolute -end-2 top-[-6%] rotate-6 rounded-full border-2 border-neo-black bg-neo-cream px-1.5 font-neo-display text-[10px] font-bold uppercase leading-tight lg:text-xs">{t('daily.hub.bonusTag')}</span> : null}
                  {mode.isNew && !mode.optional && !done ? <span className="absolute -end-2 top-[-6%] rotate-6 rounded-full border-2 border-neo-black bg-neo-pink px-1.5 font-neo-display text-[10px] font-bold uppercase leading-tight text-neo-black lg:text-xs">{t('daily.hub.newTag')}</span> : null}
                  <span className={`${LABEL} relative ring-neo-black/50 group-focus-visible:ring-4`}>
                    {mode.title}
                    {done ? <span className="ms-1.5 text-neo-lime">{mode.score ?? t('daily.journeyDone')}</span> : null}
                  </span>
                </button>
              </div>
            </div>
          );
        })}

        <div data-testid="world-stop" data-stop="prize" data-state={ready ? (mascotAt === modes.length ? 'here' : 'ahead') : 'pending'} data-chest={chestState} className={`absolute z-10 w-[92px] -translate-x-1/2 -translate-y-1/2 lg:w-[150px] ${styles.spot}`} style={spotStyle(modes.length)}>
          <div className={`relative ${animate ? styles.rise : ''}`} style={animate ? { animationDelay: `${modes.length * 70}ms` } : undefined}>
            {mascotAt === modes.length ? mascot : null}
            {chestState === 'ready' && animate ? <span aria-hidden="true" className={`absolute inset-x-[4%] top-[-6%] aspect-square rounded-full border-4 border-neo-yellow ${styles.ping}`} /> : null}
            {chestState === 'ready' ? (
              <button
                type="button"
                data-testid="world-chest-open"
                onClick={() => {
                  void haptics.tap();
                  chest?.onOpen?.();
                }}
                className="group relative block w-full focus-visible:outline-hidden"
              >
                {chestImg}
                <span className={`${LABEL.replace('bg-neo-black', 'bg-neo-yellow').replace('text-neo-cream', 'text-neo-black')} relative ring-neo-black/50 group-focus-visible:ring-4`}>{t('daily.dayPrize.open')}</span>
              </button>
            ) : (
              <>
                {chestImg}
                <span className={LABEL}>
                  {chestState === 'opened' && chest?.coins !== undefined ? (
                    <span className="text-neo-lime">{t('daily.dayPrize.coins', { coins: chest.coins })}</span>
                  ) : t('daily.todayChest.title')}
                </span>
              </>
            )}
          </div>
        </div>
        {holiday ? (() => {
          const cls = `absolute z-10 flex w-[76px] [@media(max-height:740px)]:w-[56px] -translate-x-1/2 -translate-y-1/2 flex-col items-center lg:w-[130px] ${styles.spot}`;
          const body = (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- holiday gift sprite the hub already ships */}
              <img src={holiday.gift} alt="" width={128} height={128} loading="lazy" decoding="async" className={`h-auto w-[70%] drop-shadow-[0_4px_0_rgba(0,0,0,0.85)] ${animate ? styles.rattle : ''}`} />
              <span className={`${LABEL} max-w-[210%]`}>
                {holiday.title}
                {holiday.chip ? <span className="block font-sans text-[10px] font-bold text-neo-cream/80 lg:text-xs">{holiday.chip}</span> : null}
              </span>
            </>
          );
          const at = { '--x': `${rtl ? 24 : 76}%`, '--y': '94%', '--lx': `${rtl ? 70 : 30}%`, '--ly': '84%' } as CSSProperties;
          return holiday.href ? (
            <Link href={holiday.href} data-testid="world-holiday" className={`${cls} focus-visible:outline-hidden`} style={at}>{body}</Link>
          ) : (
            <p data-testid="world-holiday" className={cls} style={at}>{body}</p>
          );
        })() : null}
      </div>

      <div data-testid="world-dock" data-state={!ready ? 'pending' : primary ? 'play' : 'cleared'} className="relative z-20 m-3 mt-3 lg:mx-auto lg:mb-6 lg:w-[480px]">
        {!ready ? (
          <span aria-hidden="true" className="block h-[68px] rounded-[22px] border-[3px] border-neo-black bg-neo-black/20" />
        ) : primary ? (
          <button
            type="button"
            data-testid={`quest-card-${primary.id}`}
            data-mode={primary.id}
            data-hero-primary
            disabled={primary.busy}
            onClick={() => {
              void haptics.tap();
              primary.onPlay();
            }}
            className={`relative flex h-[68px] w-full items-center gap-3 overflow-hidden rounded-[22px] border-[3px] border-neo-black bg-neo-lime pe-4 ps-2 text-start font-neo-display text-xl font-bold uppercase leading-tight text-neo-black shadow-[0_5px_0_0] shadow-neo-black transition-transform hover:-translate-y-0.5 active:translate-y-1 active:shadow-none focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-neo-black/50 disabled:opacity-70 lg:h-20 lg:text-2xl ${animate ? styles.dock : ''}`}
          >
            {animate ? <span aria-hidden="true" data-testid="world-dock-sweep" className={styles.sweep} /> : null}
            {/* eslint-disable-next-line @next/next/no-img-element -- the mode's own 96px art */}
            <img src={primary.art} alt="" width={96} height={96} decoding="async" className="h-[50px] w-[50px] shrink-0 rounded-2xl border-2 border-neo-black bg-neo-navy object-cover" />
            <span className="line-clamp-2 min-w-0 flex-1">{t(primary.state === 'lost' ? 'daily.world.retry' : 'daily.world.play', { mode: primary.title })}</span>
            {primary.state === 'lost' ? <RotateCw className="h-6 w-6 shrink-0" strokeWidth={3} aria-hidden="true" /> : <Play className="h-6 w-6 shrink-0 fill-neo-black rtl:-scale-x-100" strokeWidth={3} aria-hidden="true" />}
          </button>
        ) : (
          <p className={`relative flex h-[68px] items-center justify-center gap-2 overflow-hidden rounded-[22px] border-[3px] border-neo-black bg-neo-cream font-neo-display text-xl font-bold uppercase ${animate ? styles.dock : ''}`}>
            {animate ? <span aria-hidden="true" className={styles.sweep} /> : null}
            <Check className="h-6 w-6" strokeWidth={4} aria-hidden="true" />
            {t('daily.world.allClear')}
          </p>
        )}
      </div>
    </section>
  );
}
