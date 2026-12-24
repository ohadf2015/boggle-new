'use client';

import { useEffect, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { BookOpenCheck, ChartColumnBig, ListPlus, Radio } from 'lucide-react';
import { EducationShell } from '@/components/education/shell/EducationShell';
import { EduMascot } from '@/components/education/EduMascot';
import { EDU_MOTION, useReducedMotionSafe } from '@/components/education/motion';
import { resolveEducationNav } from '@/components/education/shell/navItems';
import { NB_ICON_TILE } from '@/components/teacher/nb/nbStyles';
import { ProStage } from '@/components/teacher/pro/ProStage';
import { useTeacherReveal } from '@/components/teacher/motion/useTeacherReveal';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCheckoutBlockedInApp } from '@/hooks/useCheckoutBlockedInApp';
import { useStartTeacherProTrial } from '@/hooks/useStartTeacherProTrial';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { teacherTeaserCopy, type TeacherTeaserCopy } from '@/lib/education/pro/teacherTeaserCopy';
import { trackTrialCtaView } from '@/lib/education/proFunnelTelemetry';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { cn } from '@/lib/utils';
import { TeaserGame } from './TeaserGame';
import { TeaserCta, TeaserTrialPanel } from './TeaserTrialPanel';

const UNLOCK_ART = [
  { icon: Radio, tone: 'bg-neo-pink' },
  { icon: ListPlus, tone: 'bg-neo-cyan' },
  { icon: BookOpenCheck, tone: 'bg-neo-lime' },
  { icon: ChartColumnBig, tone: 'bg-neo-yellow' },
] as const;

/**
 * What a teacher sees until the card trial starts: a class game to play, what the trial opens,
 * and the terms. Also the page of a teacher whose trial ended without a payment (`lapsed`).
 */
export function TeacherTeaser() {
  const { t, language } = useLanguage();
  const { trialUsed } = useTeacherPro();
  const lapsed = trialUsed === true;
  const [now] = useState(() => Date.now());
  const copy = teacherTeaserCopy(language, now);
  const still = useReducedMotionSafe();
  const blockedInApp = useCheckoutBlockedInApp();
  const { start, pending } = useStartTeacherProTrial(t, language, 'teacher_teaser', { trial: !lapsed });
  const revealRef = useTeacherReveal<HTMLDivElement>();
  const panelRef = useRef<HTMLDivElement>(null);
  const [panelSeen, setPanelSeen] = useState(false);

  useEffect(() => {
    trackGrowthEvent('teacher_teaser_viewed', { lapsed });
    if (!lapsed) trackTrialCtaView({ source: 'teacher_teaser' });
  }, [lapsed]);

  // The phone bar repeats the price and the button until the full terms are on screen.
  useEffect(() => {
    const el = panelRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setPanelSeen(entry.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const bar = !blockedInApp && !panelSeen;
  return (
    <TeaserShell label={copy.title} dir={copy.dir} footer={bar ? (
      <div data-testid="teaser-bar" className="flex items-center gap-3 border-t-[3px] border-edu-line bg-edu-surface px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden">
        <p className="min-w-0 flex-1 font-neo-body text-xs font-bold leading-snug text-edu-ink">{lapsed ? copy.stickyPaid : copy.sticky}</p>
        <TeaserCta copy={copy} lapsed={lapsed} pending={pending} onStart={start} testId="teaser-bar-cta" className="min-h-12 max-w-[55%] px-3 text-base" />
      </div>
    ) : undefined}>
      <div ref={revealRef} data-testid="teacher-teaser" dir={copy.dir} className="mx-auto w-full max-w-6xl px-3 py-5 sm:px-6 sm:py-8">
        <div className="flex items-center gap-4">
          <m.span
            className="shrink-0"
            initial={still ? false : { y: 40, rotate: -14, scale: 0.6 }}
            animate={{ y: 0, rotate: 0, scale: 1 }}
            transition={EDU_MOTION.spring.pop}
          >
            <EduMascot moment="welcome" size={128} className="size-20 sm:size-28 lg:size-32" />
          </m.span>
          <div className="min-w-0">
            <h1 className="text-balance font-neo-display text-2xl font-black leading-[1.08] text-edu-ink sm:text-4xl lg:text-5xl">{lapsed ? copy.lapsedTitle : copy.title}</h1>
            <p className="mt-2 max-w-[60ch] text-pretty font-neo-body text-sm font-bold text-edu-ink/85 sm:text-lg">{lapsed ? copy.lapsedLead : copy.lead}</p>
          </div>
        </div>
        <div className="mt-5 grid items-start gap-5 sm:mt-7 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-6">
          <TeaserGame copy={copy} language={language} />
          <div ref={panelRef} className={cn('min-w-0', lapsed && 'max-lg:order-first')}>
            <TeaserTrialPanel
              copy={copy}
              language={language}
              lapsed={lapsed}
              blockedInApp={blockedInApp}
              notInAppText={t('teacher.subscription.notInApp')}
              pending={pending}
              onStart={start}
            />
          </div>
        </div>
        <Unlocks copy={copy} />
      </div>
    </TeaserShell>
  );
}

function Unlocks({ copy }: { copy: TeacherTeaserCopy }) {
  return (
    <section className="mt-8 grid gap-5 lg:mt-12 lg:grid-cols-2 lg:items-center lg:gap-8">
      <div className="min-w-0">
        <h2 data-tm className="text-balance font-neo-display text-2xl font-black text-edu-ink sm:text-3xl">{copy.unlockTitle}</h2>
        <ul className="mt-4 divide-y-[3px] divide-edu-line/15">
          {copy.unlocks.map(({ title, body }, i) => {
            const { icon: Icon, tone } = UNLOCK_ART[i];
            return (
              <li key={title} data-tm className="flex items-start gap-3 py-3">
                <span aria-hidden="true" className={cn(NB_ICON_TILE, 'text-neo-black', tone)}><Icon className="size-5" strokeWidth={2.5} /></span>
                <span className="min-w-0">
                  <span className="block font-neo-display text-lg font-black leading-tight text-edu-ink">{title}</span>
                  <span className="block font-neo-body text-sm font-bold text-edu-ink/85">{body}</span>
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 font-neo-body text-sm font-black text-edu-ink">{copy.studentsFree}</p>
      </div>
      <ProStage className="w-full" />
    </section>
  );
}

/** The teacher chrome with Home alone: the other tabs would only lead back here. */
function TeaserShell({ label, dir, footer, children }: { label: string; dir: 'ltr' | 'rtl'; footer?: React.ReactNode; children: React.ReactNode }) {
  const { language } = useLanguage();
  const nav = resolveEducationNav(`/${language}/teacher`);
  return (
    <EducationShell
      nav={nav ? { ...nav, items: nav.items.slice(0, 1) } : undefined}
      tabs={false}
      className={cn(dir === 'rtl' && 'rtl')}
      scrollRegionLabel={label}
      footer={footer}
    >
      {children}
    </EducationShell>
  );
}

const TILES = ['bg-neo-lime', 'bg-neo-yellow', 'bg-neo-cyan', 'bg-neo-pink'] as const;

/** Back from checkout, waiting a few seconds for the trial to switch on. The return banner owns errors and retry. */
export function TeacherTeaserOpening() {
  const { language } = useLanguage();
  const [now] = useState(() => Date.now());
  const copy = teacherTeaserCopy(language, now);
  const still = useReducedMotionSafe();
  return (
    <TeaserShell label={copy.opening} dir={copy.dir}>
      <div data-testid="teacher-teaser-opening" role="status" dir={copy.dir} className="mx-auto flex min-h-full max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
        <EduMascot moment="gameStart" size={176} className="size-36 sm:size-44" />
        <div aria-hidden="true" className="mt-4 flex gap-2">
          {TILES.map((tone, i) => (
            <m.span
              key={tone}
              className={cn('size-9 rounded-neo border-[3px] border-neo-black shadow-hard', tone)}
              animate={still ? undefined : { y: [0, -16, 0], rotate: [0, i % 2 ? 8 : -8, 0] }}
              transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut', delay: i * 0.12 }}
            />
          ))}
        </div>
        <h1 className="mt-5 text-balance font-neo-display text-3xl font-black text-edu-ink sm:text-4xl">{copy.opening}</h1>
        <p className="mt-1 font-neo-body text-base font-bold text-edu-ink/85">{copy.openingBody}</p>
      </div>
    </TeaserShell>
  );
}
