'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import { Check, ChevronsRight, Play, Users } from 'lucide-react';
import { useHaptics } from '@/hooks/useHaptics';
import { useSoundEffects } from '@/contexts/SoundEffectsContext';
import { dailyHubFromHome, holdWipe, leaveForWorld } from '@/components/daily/world/arrival';
import { getPuzzleNumber, getSecondsUntilNextDaily } from '@/utils/dailyChallenge/dateUtils';
import { formatTimeHHMMSS } from '@/shared/utils/timeFormatting';
import { quickPlayHref } from '@/lib/quickPlay/startMode';
import { quickRoundsPlayed } from '@/lib/quickPlay/guestProgress';
import { firstGameRoute } from '@/lib/onboarding/firstGameRoute';
import { trackLandingCtaClick } from '@/utils/growthTracking';
import { EventStreak } from './EventStreak';
import { pickEventTheme } from './eventThemes';
import { usePullOpen, type PullVia } from './usePullOpen';
import { useHolidayLook, type HolidayLook } from './holidayLook';
import { pickSlideWord } from './slideWords';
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
  /** A one-line heads-up under the date tag. */
  notice?: ReactNode;
  /** A teacher's class bar: its own row on top on a phone, between the tag and the chip on desktop. Renders nothing for anyone else. */
  top?: ReactNode;
  /**
   * Play the entrance (tag slab, number slam, mascot drop, slide rise). Only when the poster was not
   * already on screen: after a server paint, replaying it made the number and mascot vanish and fly
   * back in once the page woke up. The idle loops (sway, float, digits, twinkles) follow `animate`.
   */
  enter?: boolean;
}

/** The holiday tag's room: shown by the page's holiday class (set before first paint), so the tag never pushes the poster down. */
const HOLIDAY_SLOT = 'hidden h-[30px] max-w-full [html.holiday-live_&]:flex [html.holiday-preview_&]:flex';
/** The teacher class bar's place in the top row: its own row first on a phone, mid-row on desktop. */
const TOP_SLOT = 'order-first w-full lg:order-none lg:w-auto lg:min-w-[320px] lg:max-w-[440px] lg:flex-1';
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

/** The home's one hero: today's daily as a poster in the day's colour and costume, opened by sliding on a phone, by a button on desktop. */
const HOLIDAY_MASCOTS = [
  { key: 'hanukkah', src: '/holidays/m-hanukkah.webp', width: 416, height: 512 },
  { key: 'christmas', src: '/holidays/m-christmas.webp', width: 512, height: 443 },
] as const;

function HolidayTag({ look, animate, enter }: { look: HolidayLook; animate: boolean; enter: boolean }) {
  // Exactly the height of its slot (HOLIDAY_SLOT), and never wider than the column, so it neither grows the row nor wraps the chip.
  const cls = `flex h-[30px] max-w-full rotate-1 items-center gap-1.5 rounded-full border-2 border-black bg-neo-cream pe-2.5 ps-1 font-neo-display text-xs font-bold leading-none text-black lg:text-sm ${enter ? styles.slab : ''}`;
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

export function EventPoster({ lang, t, animate, day, streak, streakLoading, atRisk, cleared, chip, peek, onPlay, notice, top, enter = animate }: EventPosterProps) {
  const entering = animate && enter;
  const router = useRouter();
  const haptics = useHaptics();
  const { playSound } = useSoundEffects();
  const theme = day ? pickEventTheme(day) : null;
  const date = day ? new Date(`${day}T00:00:00Z`) : null;
  const weekday = date ? new Intl.DateTimeFormat(lang, { weekday: 'long', timeZone: 'UTC' }).format(date) : '';
  const dateLabel = date ? new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(date) : '';
  const dir = lang === 'he' ? -1 : 1;
  const holiday = useHolidayLook(lang, t);

  // A real word, a new one each visit, spelled out tile by tile as the tab moves. Picked after
  // mount: a random pick during render would differ between the server and the client.
  const [letters, setLetters] = useState<string[]>([]);
  useEffect(() => {
    setLetters(pickSlideWord(lang));
  }, [lang]);

  const href = dailyHubFromHome(lang);
  useEffect(() => {
    router.prefetch?.(href);
  }, [router, href]);

  const onStep = useCallback(() => void haptics.selection(), [haptics]);
  const onCommit = useCallback((via: PullVia) => {
    trackLandingCtaClick('home_daily_open', { via, theme: holiday?.key ?? theme?.id ?? 'pending', streak, at_risk: atRisk, surface: 'home' });
    if (holiday) leaveForWorld({ art: holiday.art, bg: holiday.bg });
    else if (theme) leaveForWorld({ art: theme.art, bg: theme.bg });
    void haptics.success();
    void playSound('swipeTransition', { requiresGameActive: false });
  }, [theme, holiday, streak, atRisk, haptics, playSound]);
  const onOpen = useCallback(() => {
    if (animate) holdWipe(holiday?.bg ?? theme?.bg ?? 'bg-neo-navy');
    router.push(href);
  }, [router, href, animate, holiday, theme]);
  const pull = usePullOpen({ steps: letters.length, dir, animate, onStep, onCommit, onOpen });
  const flying = pull.stage === 'leave';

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

  const opened = pull.stage === 'open' || pull.stage === 'leave';
  const reveal = pull.shown;
  const streakKnown = !streakLoading;
  const streakLabel = streak > 0 ? (atRisk ? t('dailyStreak.flame.atRisk', { n: streak }) : t('homePlay.event.streakDays', { n: streak })) : t('homePlay.event.streakStart');
  const number = day ? getPuzzleNumber(day) : null;

  return (
    <section
      aria-labelledby="hp-event-label"
      data-testid="hp-hero"
      data-theme={theme?.id ?? 'pending'}
      data-stage={pull.stage}
      className={`relative isolate flex h-[calc(100svh_-_env(safe-area-inset-top,0px)_-_var(--header-height-mobile,60px)_-_var(--bottom-stack-height,64px))] max-h-[860px] min-h-[460px] flex-col overflow-hidden px-4 pb-4 pt-3 text-black [container-type:inline-size] lg:max-h-[1000px] lg:min-h-[600px] lg:px-10 lg:pb-8 lg:pt-6 ${styles.skin} ${theme?.bg ?? 'bg-neo-navy-elevated'}`}
    >
      <span aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 ${styles.dots}`} />

      <div className="relative z-20 flex flex-wrap items-start justify-between gap-x-3 gap-y-2.5 lg:flex-nowrap">
        {/* flex-1 from a zero basis on a phone: a wider tag or chip shrinks the column instead of wrapping the chip onto its own row. */}
        <div className="flex min-w-0 flex-col items-start gap-1.5 max-lg:flex-1">
          <p
            id="hp-event-label"
            data-testid="hp-event-tag"
            className={`flex min-h-9 min-w-0 -rotate-2 items-center gap-2.5 rounded-xl bg-black px-3 py-1.5 font-neo-display text-[17px] font-bold uppercase leading-none tracking-wide text-neo-cream lg:text-2xl ${day ? '' : 'invisible'} ${animate ? (entering ? `${styles.slab} ${styles.sway}` : styles.sway) : ''}`}
          >
            <span suppressHydrationWarning className="min-w-0 truncate whitespace-nowrap">
              {weekday} <span className="opacity-60 max-[379px]:hidden">· {dateLabel}</span>
            </span>
            {streakKnown ? <EventStreak days={streak} atRisk={atRisk} animate={animate} label={streakLabel} /> : null}
          </p>
          {/* The page class is set before first paint, so the tag's room is there from the start; the tag drops into it once awake. */}
          <div data-testid="hp-event-holiday-slot" className={HOLIDAY_SLOT}>
            {holiday ? <HolidayTag look={holiday} animate={animate} enter={entering} /> : null}
          </div>
          {notice}
        </div>
        {/* First on a phone (its own full row above the tag and chip), in the middle of the row on desktop. */}
        {/* A bar-sized black placeholder while a teacher's device waits for auth (teacherBarHint); the bar takes it over in the same paint. */}
        {top ? <span aria-hidden="true" data-testid="hp-event-top-hold" className={`${TOP_SLOT} hidden h-[54px] rounded-neo-xl bg-black [html.home-teacher-bar_&]:block`} /> : null}
        {top ? <div data-testid="hp-event-top" className={`${TOP_SLOT} empty:hidden`}>{top}</div> : null}
        {chip}
      </div>

      {/* On a phone this box is a size container: the number and the mascot scale with the room left, so the slide always fits, class bar or not. */}
      <div data-testid="hp-event-stage" className="relative min-h-[120px] flex-1 max-lg:[container-type:size] lg:static lg:flex lg:items-center lg:me-[360px]">
        <p
          data-testid="hp-event-number"
          aria-hidden="true"
          dir="ltr"
          className={`absolute inset-x-0 top-[3%] -rotate-[5deg] text-center font-neo-display text-[min(44cqw,44cqh)] font-bold leading-[0.8] tracking-tighter lg:static lg:text-start lg:text-[min(16cqw,36dvh)] xl:text-[min(18cqw,40dvh)] ${entering ? styles.slam : ''}`}
        >
          {number === null ? '' : (
            <span className="inline-block">
              <span className="align-top text-[0.42em] opacity-80">#</span>
              {String(number).split('').map((digit, i) => (
                <span key={i} className={animate ? styles.digit : 'inline-block'} style={animate ? { animationDelay: `${1.5 + i * 0.18}s` } : undefined}>{digit}</span>
              ))}
            </span>
          )}
        </p>

        {theme ? (
          <div className={`absolute bottom-[26px] start-1/2 ${flying ? 'z-40' : ''} h-[min(68%,300px)] -translate-x-1/2 rtl:translate-x-1/2 lg:bottom-8 lg:end-[400px] lg:start-auto lg:h-[min(50%,340px)] lg:w-[250px] lg:translate-x-0 lg:rtl:translate-x-0 xl:end-[380px] xl:h-[min(72%,560px)] xl:w-[min(34cqw,460px)] ${entering ? styles.drop : ''}`}>
            <div aria-hidden="true" className="relative h-full">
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

        {cleared ? (
          <span className={`absolute end-2 top-[30%] flex h-16 w-16 rotate-12 items-center justify-center rounded-full border-[3px] border-black bg-neo-cream shadow-[0_4px_0_0] shadow-neo-black lg:end-auto lg:start-[46%] lg:top-[56%] lg:h-24 lg:w-24 ${animate ? styles.stamp : ''}`}>
            <Check className="h-10 w-10 lg:h-14 lg:w-14" strokeWidth={4} aria-hidden="true" />
          </span>
        ) : null}

        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 z-10 flex translate-y-[14px] justify-center gap-[1.6%] lg:hidden">
          {letters.map((ch, i) => (
            <span
              key={`${ch}-${i}`}
              data-testid="hp-event-tile"
              className={`flex aspect-[10/11] w-[12.6%] max-w-[52px] items-center justify-center rounded-xl border-[3px] border-black font-neo-display text-[clamp(20px,6.4cqw,27px)] font-bold uppercase text-black shadow-[0_4px_0_0] shadow-neo-black lg:max-w-[64px] lg:text-3xl ${i % 2 ? 'rotate-3' : '-rotate-3'} ${cleared ? 'bg-neo-lime' : 'bg-white'} ${styles.tile} ${reveal > i ? styles.up : ''} ${opened && animate ? styles.cheer : ''}`}
              style={opened ? { animationDelay: `${i * 45}ms` } : undefined}
            >
              {ch}
            </span>
          ))}
        </div>
      </div>

      <div className="relative z-10 mt-6 lg:me-[360px]">
        <div className="lg:max-w-[310px] xl:max-w-[500px]">
          {/* Always the slide, even once today is done: a done day still opens the daily page by sliding. */}
            <div
              ref={pull.track}
              data-testid="hp-event-track"
              data-state={cleared === null ? 'pending' : 'ready'}
              className={`relative h-[78px] rounded-[26px] border-[3px] border-black bg-black lg:hidden ${entering ? styles.rise : ''}`}
            >
              {cleared !== null ? (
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
          {/* A real link, server-rendered, so home keeps a crawlable path to the daily. */}
          <Link
              href={href}
              data-hero-primary={cleared === null ? undefined : true}
              data-testid="hp-event-launch"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                pull.open(e.detail === 0 ? 'key' : 'tap');
              }}
              className={`hidden h-[92px] w-full items-center gap-3 rounded-[26px] border-[3px] border-black bg-black pe-4 ps-[5px] text-start font-neo-display font-bold uppercase leading-tight tracking-wide text-neo-cream transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-neo-cream lg:flex ${entering ? styles.rise : ''}`}
            >
              <span className="relative flex h-[76px] w-[104px] shrink-0 items-center justify-center overflow-hidden rounded-[20px] border-[3px] border-black bg-neo-lime shadow-[inset_0_-6px_0_0_rgba(0,0,0,0.25)]">
                {animate && pull.stage === 'idle' ? <span aria-hidden="true" className={styles.glint} /> : null}
                <Play className="h-10 w-10 fill-black text-black rtl:-scale-x-100" strokeWidth={3} aria-hidden="true" />
              </span>
              <span className="line-clamp-2 min-w-0 flex-1 text-[22px] xl:text-[26px]">{t(cleared ? 'homePlay.event.doneCta' : atRisk ? 'homePlay.event.playRisk' : 'homePlay.event.play')}</span>
            </Link>

          <div className={`mt-2 flex min-h-8 items-center justify-center lg:justify-start ${cleared ? '' : 'lg:hidden'} ${animate ? styles.peek : ''}`}>{cleared ? <NextIn t={t} /> : peek}</div>

          <div data-testid="hp-secondary" className="grid grid-cols-2 gap-2.5 pt-2 lg:gap-3 lg:pt-4">
            <Link href={playHref} data-testid="hp-play-now" onClick={quickPlay} className={PILL}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neo-cyan">
                <Play className="h-5 w-5 fill-black text-black" strokeWidth={2.5} aria-hidden="true" />
              </span>
              <span className="line-clamp-2 min-w-0 text-[15px] leading-[1.1] lg:max-xl:text-[13px] xl:text-lg">{t('homePlay.quickRound')}</span>
            </Link>
            <Link href={`/${lang}/multiplayer?autoCreate=true`} data-testid="hp-play-friends" onClick={() => trackLandingCtaClick('home_play_friends')} className={PILL}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neo-pink">
                <Users className="h-5 w-5 text-black" strokeWidth={2.75} aria-hidden="true" />
              </span>
              <span className="line-clamp-2 min-w-0 text-[15px] leading-[1.1] lg:max-xl:text-[13px] xl:text-lg">{t('homePlay.chipMultiplayer')}</span>
            </Link>
          </div>
        </div>
      </div>

      {pull.stage === 'leave' && animate ? <span aria-hidden="true" className={`pointer-events-none absolute bottom-[150px] left-1/2 z-30 h-24 w-24 rounded-full ${holiday?.bg ?? theme?.bg ?? 'bg-neo-navy'} ${styles.wipe}`} /> : null}
    </section>
  );
}
