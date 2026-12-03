'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { Check, ChevronsDown, ChevronsRight, Play, Users } from 'lucide-react';
import { useHaptics } from '@/hooks/useHaptics';
import { useSoundEffects } from '@/contexts/SoundEffectsContext';
import { holdWipe, leaveForWorld } from '@/components/daily/world/arrival';
import { getPuzzleNumber, getSecondsUntilNextDaily } from '@/utils/dailyChallenge/dateUtils';
import { formatTimeHHMMSS } from '@/shared/utils/timeFormatting';
import { quickPlayHref } from '@/lib/quickPlay/startMode';
import { quickRoundsPlayed } from '@/lib/quickPlay/guestProgress';
import { firstGameRoute } from '@/lib/onboarding/firstGameRoute';
import { trackLandingCtaClick } from '@/utils/growthTracking';
import type { Language } from '@/types';
import { EventStreak } from './EventStreak';
import { pickEventTheme } from './eventThemes';
import { usePullOpen, type PullVia } from './usePullOpen';
import { useLaunch, type LaunchVia } from './useLaunch';
import { useHolidayLook, type HolidayLook } from './holidayLook';
import styles from './eventMotion.module.css';

type T = (key: string, params?: Record<string, string | number>) => string;

export interface EventPosterProps {
  lang: string;
  t: T;
  animate: boolean;
  /** Today's puzzle day (YYYY-MM-DD) as the server rendered it; null paints nothing day-specific. */
  day: string | null;
  streak: number;
  streakLoading: boolean;
  atRisk: boolean;
  /** A daily is played today; null while that is still resolving. */
  cleared: boolean | null;
  /** The corner profile chip. */
  chip: ReactNode;
  /** The thin leaderboard peek (phones). */
  peek: ReactNode;
  /** A first-time player's quick play opens the coached first round instead. */
  onPlay?: () => void;
  /** How a phone opens the daily: sling the mascot, or the older pull tab. */
  launch?: 'sling' | 'pull';
}

/** The one-line switch between the two phone interactions. */
export const PHONE_LAUNCH: 'sling' | 'pull' = 'sling';
const HINT_KEY = 'lexiclash:home-sling-seen';

const PILL = 'flex h-[52px] min-w-0 items-center gap-2 rounded-2xl border-[3px] border-black bg-black pe-3 ps-1.5 font-neo-display text-base font-bold leading-tight text-neo-cream transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-black/40 xl:h-14 xl:text-lg';
const TWINKLES = [
  { x: '-14%', y: '8%', s: 22, d: 0 },
  { x: '104%', y: '22%', s: 16, d: 0.9 },
  { x: '-6%', y: '64%', s: 14, d: 1.7 },
  { x: '98%', y: '70%', s: 20, d: 0.4 },
];

function NextIn({ t }: { t: T }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    setLeft(getSecondsUntilNextDaily());
    const id = setInterval(() => setLeft(getSecondsUntilNextDaily()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <p data-testid="hp-event-next" className="text-center text-sm font-bold tabular-nums text-black/75">
      {t('homePlay.event.nextIn', { time: left === null ? '--:--:--' : formatTimeHHMMSS(left) })}
    </p>
  );
}

/** The home's one hero: today's daily as a poster in the day's colour and costume, opened by pulling its tab. */
const HOLIDAY_MASCOTS = [
  { key: 'hanukkah', src: '/holidays/m-hanukkah.webp', width: 416, height: 512 },
  { key: 'christmas', src: '/holidays/m-christmas.webp', width: 512, height: 443 },
] as const;

function HolidayTag({ look, animate }: { look: HolidayLook; animate: boolean }) {
  const cls = `flex min-h-7 w-max max-w-[calc(100cqw-32px)] rotate-1 items-center gap-1.5 rounded-full border-2 border-black bg-neo-cream py-0.5 pe-2.5 ps-1 font-neo-display text-xs font-bold leading-none text-black lg:text-sm ${animate ? styles.slab : ''}`;
  const body = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- 22px holiday prop sprite */}
      <img src={look.prop} alt="" width={22} height={22} decoding="async" className={`h-[22px] w-[22px] shrink-0 object-contain ${animate ? styles.sway : ''}`} />
      <span className="min-w-0 truncate">{look.title}{look.chip ? <span className="opacity-70"> · {look.chip}</span> : null}</span>
    </>
  );
  return look.href ? (
    <Link href={look.href} data-testid="hp-event-holiday" onClick={() => trackLandingCtaClick('home_holiday_tag', { holiday: look.key })} className={`${cls} focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-black/40`}>{body}</Link>
  ) : (
    <p data-testid="hp-event-holiday" className={cls}>{body}</p>
  );
}

export function EventPoster({ lang, t, animate, day, streak, streakLoading, atRisk, cleared, chip, peek, onPlay, launch = PHONE_LAUNCH }: EventPosterProps) {
  const router = useRouter();
  const haptics = useHaptics();
  const { playSound } = useSoundEffects();
  const theme = day ? pickEventTheme(day) : null;
  const date = day ? new Date(`${day}T00:00:00Z`) : null;
  const weekday = date ? new Intl.DateTimeFormat(lang, { weekday: 'long', timeZone: 'UTC' }).format(date) : '';
  const dateLabel = date ? new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(date) : '';
  const dir = lang === 'he' ? -1 : 1;
  const holiday = useHolidayLook(lang, t);

  // Today's letters ride a lazy chunk: they stay hidden until the tab moves, so the generator is kept out of first paint.
  const [letters, setLetters] = useState<string[]>([]);
  useEffect(() => {
    if (!day) return undefined;
    let live = true;
    void import('@/utils/dailyChallenge/wordWheelGeneration').then((m) => {
      if (live) setLetters(m.generateWordWheelPuzzle(day, lang as Language).allLetters);
    }).catch(() => {
      /* chunk failed to load: the tab still opens, without the letter reveal */
    });
    return () => {
      live = false;
    };
  }, [day, lang]);

  const href = `/${lang}/daily`;
  useEffect(() => {
    router.prefetch?.(href);
  }, [router, href]);

  const onStep = useCallback(() => void haptics.selection(), [haptics]);
  const onCommit = useCallback((via: PullVia | LaunchVia) => {
    try {
      localStorage.setItem(HINT_KEY, '1');
    } catch {
      /* storage blocked: the hint shows again next visit */
    }
    trackLandingCtaClick('home_daily_open', { via, launch, theme: holiday?.key ?? theme?.id ?? 'pending', streak, at_risk: atRisk, surface: 'home' });
    if (holiday) leaveForWorld({ art: holiday.art, bg: holiday.bg });
    else if (theme) leaveForWorld({ art: theme.art, bg: theme.bg });
    void haptics.success();
    void playSound('swipeTransition', { requiresGameActive: false });
  }, [theme, holiday, launch, streak, atRisk, haptics, playSound]);
  const onOpen = useCallback(() => {
    if (animate) holdWipe(holiday?.bg ?? theme?.bg ?? 'bg-neo-navy');
    router.push(href);
  }, [router, href, animate, holiday, theme]);
  const pull = usePullOpen({ steps: letters.length, dir, animate, onStep, onCommit, onOpen });
  const sling = launch === 'sling';
  const shot = useLaunch({ animate, enabled: sling && cleared === false, onTick: onStep, onCommit, onOpen });
  const stage = sling ? shot.stage : pull.stage;
  const flying = stage === 'fly' || stage === 'leave';

  // Hidden until storage is read, so a returning player never sees the hint flash.
  const [taught, setTaught] = useState(true);
  useEffect(() => {
    try {
      setTaught(localStorage.getItem(HINT_KEY) !== null);
    } catch {
      /* storage blocked: no hint */
    }
  }, []);
  const hint = sling && cleared === false && !taught && stage === 'idle';

  const [playHref, setPlayHref] = useState(() => quickPlayHref(lang, 'classic'));
  useEffect(() => {
    let first = false;
    try {
      first = quickRoundsPlayed() === 0;
    } catch {
      /* storage blocked: keep the plain round */
    }
    setPlayHref(first ? firstGameRoute(lang) : quickPlayHref(lang, 'classic'));
  }, [lang]);
  const quickPlay = (e: MouseEvent<HTMLAnchorElement>) => {
    trackLandingCtaClick('fresh_hero_play', { opens_ftue: !!onPlay });
    if (!onPlay || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onPlay();
  };

  const opened = !sling && (pull.stage === 'open' || pull.stage === 'leave');
  const reveal = cleared ? letters.length : pull.shown;
  const streakKnown = !streakLoading;
  const streakLabel = streak > 0 ? (atRisk ? t('dailyStreak.flame.atRisk', { n: streak }) : t('homePlay.event.streakDays', { n: streak })) : t('homePlay.event.streakStart');
  const number = day ? getPuzzleNumber(day) : null;

  return (
    <section
      aria-labelledby="hp-event-label"
      data-testid="hp-hero"
      data-theme={theme?.id ?? 'pending'}
      ref={shot.root}
      data-stage={stage}
      onPointerDown={shot.skip}
      className={`relative isolate flex h-[calc(100svh-124px)] max-h-[860px] min-h-[540px] flex-col overflow-hidden px-4 pb-4 pt-3 text-black [container-type:inline-size] lg:max-h-[1000px] lg:min-h-[600px] lg:px-10 lg:pb-8 lg:pt-6 ${styles.skin} ${theme?.bg ?? 'bg-neo-navy-elevated'}`}
    >
      <span aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 ${styles.dots}`} />

      <div className="relative z-20 flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col items-start gap-1.5">
          <p
            id="hp-event-label"
            data-testid="hp-event-tag"
            className={`flex min-h-9 min-w-0 -rotate-2 items-center gap-2.5 rounded-xl bg-black px-3 py-1.5 font-neo-display text-[17px] font-bold uppercase leading-none tracking-wide text-neo-cream lg:text-2xl ${day ? '' : 'invisible'} ${animate ? `${styles.slab} ${styles.sway}` : ''}`}
          >
            <span suppressHydrationWarning className="min-w-0 truncate whitespace-nowrap">
              {weekday} <span className="opacity-60 max-[379px]:hidden">· {dateLabel}</span>
            </span>
            {streakKnown ? <EventStreak days={streak} atRisk={atRisk} animate={animate} label={streakLabel} /> : null}
          </p>
          {holiday ? <HolidayTag look={holiday} animate={animate} /> : null}
        </div>
        {chip}
      </div>

      <div className="relative min-h-[200px] flex-1 lg:static lg:flex lg:items-center lg:me-[360px]">
        <p
          data-testid="hp-event-number"
          aria-hidden="true"
          dir="ltr"
          className={`absolute inset-x-0 top-[3%] -rotate-[5deg] text-center font-neo-display text-[min(47cqw,22dvh)] font-bold leading-[0.8] tracking-tighter lg:static lg:text-start lg:text-[min(16cqw,36dvh)] xl:text-[min(18cqw,40dvh)] ${animate ? styles.slam : ''}`}
        >
          {number === null ? '' : (
            <span className={animate ? styles.brace : 'inline-block'}>
              <span className="align-top text-[0.42em] opacity-80">#</span>
              {String(number).split('').map((digit, i) => (
                <span key={i} className={animate ? styles.digit : 'inline-block'} style={animate ? { animationDelay: `${1.5 + i * 0.18}s` } : undefined}>{digit}</span>
              ))}
            </span>
          )}
        </p>

        {sling && animate && flying ? (
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[22%] z-30 flex justify-center lg:end-auto lg:start-[22%] lg:top-[40%]">
            {letters.map((ch, i) => {
              const a = (i / Math.max(1, letters.length)) * Math.PI * 2 - Math.PI / 2;
              return (
                <span key={`${ch}-${i}`} className={`absolute flex h-11 w-10 items-center justify-center rounded-xl border-[3px] border-black bg-white font-neo-display text-2xl font-bold uppercase text-black shadow-[0_4px_0_0] shadow-neo-black ${i === 0 ? 'bg-neo-yellow' : ''} ${styles.shard}`} style={{ '--dx': `${Math.round(Math.cos(a) * 128)}px`, '--dy': `${Math.round(Math.sin(a) * 84)}px`, '--r': `${i % 2 ? 9 : -9}deg`, animationDelay: `${180 + i * 18}ms` } as CSSProperties}>{ch}</span>
              );
            })}
          </div>
        ) : null}

        {theme ? (
          <div className={`absolute bottom-[26px] start-1/2 ${flying || pull.stage === 'leave' ? 'z-40' : ''} h-[min(60%,270px)] -translate-x-1/2 rtl:translate-x-1/2 lg:bottom-8 lg:end-[400px] lg:start-auto lg:h-[min(50%,340px)] lg:w-[250px] lg:translate-x-0 lg:rtl:translate-x-0 xl:end-[380px] xl:h-[min(72%,560px)] xl:w-[min(34cqw,460px)] ${animate ? styles.drop : ''}`}>
            {sling && animate ? (
              <span aria-hidden="true" className={`lg:hidden ${styles.rig}`}>
                <i className={styles.bandL} />
                <i className={styles.bandR} />
                <i className={styles.pegL} />
                <i className={styles.pegR} />
                {[0, 1, 2, 3, 4].map((n) => <i key={n} className={styles.aim} style={{ '--i': n } as CSSProperties} />)}
              </span>
            ) : null}
            <div
              data-testid="hp-event-sling"
              aria-hidden="true"
              {...(sling ? shot.bind : {})}
              className={`relative h-full ${sling && cleared === false ? 'pointer-coarse:touch-none pointer-coarse:select-none' : ''} ${sling && animate ? `${styles.sling} ${hint ? styles.teach : ''}` : ''}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- one keyed sprite; it is the hero image and is fetched first */}
              <img
                data-testid="hp-event-mascot"
                src={theme.art}
                alt=""
                width={theme.width}
                height={theme.height}
                fetchPriority="high"
                decoding="async"
                className={`holiday-mascot-default h-full w-auto max-w-none drop-shadow-[0_6px_0_rgba(0,0,0,0.9)] lg:w-full lg:object-contain lg:object-bottom ${opened ? styles.leap : animate ? styles.float : ''}`}
              />
              {HOLIDAY_MASCOTS.map((m) => (
                // eslint-disable-next-line @next/next/no-img-element -- shown only under the holiday page class; lazy, so a hidden one is never fetched
                <img key={m.key} src={m.src} alt="" width={m.width} height={m.height} loading="lazy" decoding="async" className={`holiday-mascot-${m.key} h-full w-auto max-w-none drop-shadow-[0_6px_0_rgba(0,0,0,0.9)] lg:w-full lg:object-contain lg:object-bottom ${opened ? styles.leap : animate ? styles.float : ''}`} />
              ))}
              {animate ? TWINKLES.map((tw, i) => (
                <span key={i} aria-hidden="true" className={`absolute bg-black [clip-path:polygon(50%_0,62%_38%,100%_50%,62%_62%,50%_100%,38%_62%,0_50%,38%_38%)] ${styles.twinkle}`} style={{ left: tw.x, top: tw.y, width: tw.s, height: tw.s, animationDelay: `${tw.d}s` }} />
              )) : null}
            </div>
          </div>
        ) : null}

        {hint ? (
          <p data-testid="hp-event-hint" className={`pointer-events-none absolute inset-x-0 bottom-[-4px] z-20 flex justify-center lg:hidden ${animate ? styles.rise : ''}`}>
            <span className="flex items-center gap-1 rounded-full bg-black px-2.5 py-1 font-neo-display text-xs font-bold text-neo-cream">
              <ChevronsDown className={`h-3.5 w-3.5 ${animate ? styles.blink : ''}`} strokeWidth={3.5} aria-hidden="true" />
              {t('homePlay.event.slingHint')}
            </span>
          </p>
        ) : null}

        {cleared ? (
          <span className={`absolute end-2 top-[30%] flex h-16 w-16 rotate-12 items-center justify-center rounded-full border-[3px] border-black bg-neo-cream shadow-[0_4px_0_0] shadow-neo-black lg:end-auto lg:start-[46%] lg:top-[56%] lg:h-24 lg:w-24 ${animate ? styles.stamp : ''}`}>
            <Check className="h-10 w-10 lg:h-14 lg:w-14" strokeWidth={4} aria-hidden="true" />
          </span>
        ) : null}

        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 z-10 flex translate-y-[14px] justify-center gap-[1.6%] lg:hidden">
          {letters.map((ch, i) => (
            <span
              key={`${ch}-${i}`}
              className={`flex aspect-[10/11] w-[12.6%] max-w-[52px] items-center justify-center rounded-xl border-[3px] border-black font-neo-display text-[clamp(20px,6.4cqw,27px)] font-bold uppercase text-black shadow-[0_4px_0_0] shadow-neo-black lg:max-w-[64px] lg:text-3xl ${i % 2 ? 'rotate-3' : '-rotate-3'} ${cleared ? 'bg-neo-lime' : i === 0 ? 'bg-neo-yellow' : 'bg-white'} ${styles.tile} ${reveal > i ? styles.up : ''} ${opened && animate ? styles.cheer : ''}`}
              style={opened ? { animationDelay: `${i * 45}ms` } : undefined}
            >
              {ch}
            </span>
          ))}
        </div>
      </div>

      <div className="relative z-10 mt-6 lg:me-[360px]">
        <div className="lg:max-w-[310px] xl:max-w-[500px]">
          {cleared ? (
            <Link
              href={href}
              data-hero-primary
              data-testid="hp-event-done"
              onClick={() => trackLandingCtaClick('home_daily_done', { theme: theme?.id ?? 'pending', surface: 'home' })}
              className={`flex h-[78px] items-center justify-center gap-2.5 rounded-[26px] border-[3px] border-black bg-black px-4 text-center font-neo-display text-xl font-bold uppercase leading-tight text-neo-cream transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-black/40 lg:h-[92px] lg:text-3xl ${animate ? styles.rise : ''}`}
            >
              <Check className="h-6 w-6 text-neo-lime" strokeWidth={3.5} aria-hidden="true" />
              {t('homePlay.event.doneCta')}
            </Link>
          ) : sling ? (
            cleared === false ? (
              <button
                type="button"
                data-hero-primary
                data-testid="hp-event-launch"
                onClick={(e) => shot.launch(e.detail === 0 ? 'key' : 'tap')}
                className={`flex h-[78px] w-full items-center gap-3 rounded-[26px] border-[3px] border-black bg-black pe-4 ps-[5px] text-start font-neo-display text-xl font-bold uppercase leading-tight tracking-wide text-neo-cream transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-neo-cream xl:h-[92px] ${animate ? styles.rise : ''}`}
              >
                <span className="relative flex h-[62px] w-[84px] shrink-0 items-center justify-center overflow-hidden rounded-[20px] border-[3px] border-black bg-neo-lime shadow-[inset_0_-6px_0_0_rgba(0,0,0,0.25)] xl:h-[76px] xl:w-[104px]">
                  {animate && stage === 'idle' ? <span aria-hidden="true" className={styles.glint} /> : null}
                  <Play className="h-8 w-8 fill-black text-black rtl:-scale-x-100 lg:h-10 lg:w-10" strokeWidth={3} aria-hidden="true" />
                </span>
                <span className="line-clamp-2 min-w-0 flex-1 text-[19px] xl:text-[26px]">{t(atRisk ? 'homePlay.event.playRisk' : 'homePlay.event.play')}</span>
              </button>
            ) : (
              <span aria-hidden="true" data-testid="hp-event-track" data-state="pending" className="block h-[78px] rounded-[26px] border-[3px] border-black bg-black lg:h-[92px]" />
            )
          ) : (
            <div
              ref={pull.track}
              data-testid="hp-event-track"
              data-state={cleared === null ? 'pending' : 'ready'}
              className={`relative h-[78px] rounded-[26px] border-[3px] border-black bg-black lg:h-[92px] ${animate ? styles.rise : ''}`}
            >
              {cleared === false ? (
                <>
                  <span aria-hidden="true" className={`absolute inset-0 flex items-center justify-center gap-2 pe-3 ps-[96px] font-neo-display text-xl font-bold uppercase lg:ps-[120px] tracking-wide text-neo-cream/85 transition-opacity duration-150 lg:text-2xl ${pull.stage === 'idle' ? '' : 'opacity-0'}`}>
                    <span className="line-clamp-2 min-w-0 text-center text-[17px] leading-tight lg:text-2xl">{t(atRisk ? 'homePlay.event.pullRisk' : 'homePlay.event.pull')}</span>
                    <ChevronsRight className={`h-6 w-6 shrink-0 rtl:-scale-x-100 ${animate ? styles.blink : ''}`} strokeWidth={3} />
                  </span>
                  <button
                    ref={pull.handle}
                    type="button"
                    data-hero-primary
                    data-testid="hp-event-handle"
                    aria-label={t('homePlay.event.openAria')}
                    {...pull.bind}
                    className="absolute top-[5px] flex h-[62px] w-[84px] cursor-grab touch-none select-none items-center justify-center overflow-hidden rounded-[20px] border-[3px] border-black bg-neo-lime shadow-[inset_0_-6px_0_0_rgba(0,0,0,0.25)] hover:brightness-110 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-neo-cream active:cursor-grabbing ltr:left-[5px] rtl:right-[5px] lg:h-[76px] lg:w-[104px]"
                  >
                    {animate && pull.stage === 'idle' ? <span aria-hidden="true" className={styles.glint} /> : null}
                    <span className={`relative flex ${animate && pull.stage === 'idle' ? styles.tug : ''}`}>
                      <ChevronsRight className="h-9 w-9 rtl:-scale-x-100 lg:h-11 lg:w-11" strokeWidth={3.4} aria-hidden="true" />
                    </span>
                  </button>
                </>
              ) : null}
            </div>
          )}

          <div className={`mt-2 flex min-h-8 items-center justify-center lg:justify-start ${cleared ? '' : 'lg:hidden'} ${animate ? styles.peek : ''}`}>{cleared ? <NextIn t={t} /> : peek}</div>

          <div data-testid="hp-secondary" className="grid grid-cols-2 gap-2.5 pt-2 lg:gap-3 lg:pt-4">
            <Link href={playHref} data-testid="hp-play-now" onClick={quickPlay} className={PILL}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neo-cyan">
                <Play className="h-5 w-5 fill-black text-black" strokeWidth={2.5} aria-hidden="true" />
              </span>
              <span className="line-clamp-2 min-w-0 text-[15px] leading-[1.1] xl:text-lg">{t('homePlay.quickRound')}</span>
            </Link>
            <Link href={`/${lang}/multiplayer?autoCreate=true`} data-testid="hp-play-friends" onClick={() => trackLandingCtaClick('home_play_friends')} className={PILL}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neo-pink">
                <Users className="h-5 w-5 text-black" strokeWidth={2.75} aria-hidden="true" />
              </span>
              <span className="line-clamp-2 min-w-0 text-[15px] leading-[1.1] xl:text-lg">{t('homePlay.chipMultiplayer')}</span>
            </Link>
          </div>
        </div>
      </div>

      {stage === 'leave' && animate ? <span aria-hidden="true" className={`pointer-events-none absolute bottom-[150px] left-1/2 z-30 h-24 w-24 rounded-full ${holiday?.bg ?? theme?.bg ?? 'bg-neo-navy'} ${styles.wipe}`} /> : null}
    </section>
  );
}
