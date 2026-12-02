'use client';

/**
 * Bottom dock: everything that is not "play now", one tap away — one painted
 * plaque with illustrated icon medallions, not a row of flat outline tiles.
 */

import Link from 'next/link';
import type { ReactNode } from 'react';
import { BookOpen, Compass, Sparkles, Trophy, User, Users } from 'lucide-react';
import posthog from '@/lib/analytics/lazyPosthog';
import { useLanguage } from '@/contexts/LanguageContext';
import { InkPanel, Medallion, type Tone } from './chrome';
import { useQuestMotion } from '@/components/education/wordQuest/useQuestMotion';
import { useQuestBeta } from '@/components/education/wordQuest/useQuestBeta';

interface Props {
  locale: string;
  /** Words due for review, badged on Lessons for students outside the quest beta. */
  reviewCount?: number;
  /** Daily Quest: its lesson and that lesson's due words (due null while unknown). Omitted: plain quest link; null: no quest item. */
  quest?: { lessonId: string | null; due: number | null } | null;
  onOpenClass?: () => void;
  /** Secondary solo practice — only when the hero is not already solo. */
  onSolo?: () => void;
  /** Desktop: bigger medallions and labels. */
  big?: boolean;
  /** A phone on its side: medallions only (the label stays for screen readers and as a tooltip). */
  iconOnly?: boolean;
}

// Icon over a short label. Labels are never uppercased (Hebrew/Japanese have no
// case, and "UTMÄRKELSER" is a third wider than "Utmärkelser") and may wrap to
// two lines instead of being clipped — every locale fits at 390px.
// `icon-only`: opts out of a global landscape-phone rule that pads every button.
const ITEM_BASE =
  'icon-only relative flex flex-col items-center justify-start gap-0.5 rounded-[12px] px-0.5 pt-1 font-neo-display text-xs leading-[1.05] font-black text-edu-ink outline-none transition-transform active:translate-y-[2px] focus-visible:ring-2 focus-visible:ring-neo-yellow';
/** Phone: five equal columns. Desktop: each item as wide as its label (never crushed). */
const itemClass = (big: boolean, iconOnly: boolean) =>
  `${ITEM_BASE} ${iconOnly ? 'w-11 flex-none justify-center pt-0' : big ? 'min-w-[4.5rem] flex-none px-2' : 'min-w-0 flex-1'}`;

function Item({ tone, icon, label, badge, big, iconOnly }: { tone: Tone; icon: ReactNode; label: string; badge?: ReactNode; big?: boolean; iconOnly?: boolean }) {
  return (
    <>
      <Medallion tone={tone} size={big ? 42 : iconOnly ? 34 : 30} shadow={2}>
        {icon}
      </Medallion>
      <span
        dir="auto"
        data-testid="academy-dock-label"
        // Auto-shrink: a long single word (sv "Utmärkelser", es "Lecciones")
        // steps down a size rather than breaking mid-word.
        className={
          iconOnly
            ? 'sr-only'
            : `max-w-full text-center ${big ? 'whitespace-nowrap text-sm' : `line-clamp-2 break-words ${label.length > 9 ? 'tracking-tight [hyphens:auto]' : ''}`}`
        }
      >
        {label}
      </span>
      {badge}
    </>
  );
}

export function AcademyDock({ locale, reviewCount = 0, quest: questProp = { lessonId: null, due: null }, onOpenClass, onSolo, big = false, iconOnly = false }: Props) {
  const { t } = useLanguage();
  const { anim } = useQuestMotion();
  const beta = useQuestBeta();
  const quest = beta ? questProp : null;
  const ITEM = itemClass(big, iconOnly);
  // Inline: some global mobile rules pad every <button> (the padding utilities lose to them).
  const ITEM_PAD = { padding: iconOnly ? 0 : big ? '4px 8px 0' : '4px 2px 0' };
  const icon = big ? 'h-5 w-5 text-neo-black' : 'h-4 w-4 text-neo-black';
  return (
    <InkPanel as="nav" tone="night" aria-label={t('academy.student.dockLabel', 'Academy')} className={`flex items-stretch gap-0.5 px-1 py-1 ${big ? 'h-[92px] px-2 py-2' : iconOnly ? 'h-14 items-center px-1.5' : 'h-[72px]'}`}>
      <Link href={`/${locale}/student/lessons`} data-testid="academy-dock-lessons" className={ITEM} style={ITEM_PAD}>
        <Item
          big={big}
          iconOnly={iconOnly}
          tone="teal"
          icon={<BookOpen className={`${icon} fill-neo-cream`} strokeWidth={2.5} />}
          label={t('academy.student.dockLessons', 'Lessons')}
          badge={
            !beta && reviewCount > 0 ? (
              <span className="absolute -top-2 end-1" aria-label={t('academy.student.reviewDueAria', '{count} words to review', { count: reviewCount })}>
                <Medallion tone="pink" size={20} shadow={1}>
                  <span className="font-neo-display text-xs font-black leading-none text-neo-black">{reviewCount}</span>
                </Medallion>
              </span>
            ) : undefined
          }
        />
      </Link>
      {quest && (
        <Link
          href={`/${locale}/student/quest${quest.lessonId ? `?lesson=${encodeURIComponent(quest.lessonId)}` : ''}`}
          data-testid="academy-dock-quest"
          onClick={() => posthog.capture('student_quest_cta_clicked', { due: quest.due })}
          className={ITEM}
          style={ITEM_PAD}
        >
          <Item
            big={big}
            iconOnly={iconOnly}
            tone="ember"
            icon={<Compass className={`${icon} fill-neo-cream`} strokeWidth={2.5} />}
            label={t('student.today.questShort', 'Quest')}
            badge={
              quest.due ? (
                <span data-testid="academy-dock-quest-due" className={`absolute -top-2 end-1 ${anim('pulseOnce')}`} aria-label={t('academy.student.reviewDueAria', '{count} words to review', { count: quest.due })}>
                  <Medallion tone="pink" size={20} shadow={1}>
                    <span className="font-neo-display text-xs font-black leading-none text-neo-black">{quest.due}</span>
                  </Medallion>
                </span>
              ) : undefined
            }
          />
        </Link>
      )}
      {onOpenClass && (
        <button type="button" onClick={onOpenClass} data-testid="academy-dock-class" className={ITEM} style={ITEM_PAD}>
          <Item big={big} iconOnly={iconOnly} tone="lime" icon={<Users className={`${icon} fill-neo-cream`} strokeWidth={2.5} />} label={t('academy.student.dockClass', 'Class')} />
        </button>
      )}
      {onSolo && (
        <button
          type="button"
          onClick={onSolo}
          data-testid="academy-solo"
          aria-label={t('student.dashboard.soloPractice', 'Solo Practice')}
          className={ITEM} style={ITEM_PAD}
        >
          <Item big={big} iconOnly={iconOnly} tone="plum" icon={<Sparkles className={`${icon} fill-neo-yellow`} strokeWidth={2.5} />} label={t('academy.student.solo', 'Solo')} />
        </button>
      )}
      <Link href={`/${locale}/student/achievements`} data-testid="academy-dock-awards" className={ITEM} style={ITEM_PAD}>
        <Item big={big} iconOnly={iconOnly} tone="gold" icon={<Trophy className={`${icon} fill-neo-yellow`} strokeWidth={2.5} />} label={t('teacher.nav.studentAchievements', 'Awards')} />
      </Link>
      <Link href={`/${locale}/student/profile`} data-testid="academy-dock-me" className={ITEM} style={ITEM_PAD}>
        <Item big={big} iconOnly={iconOnly} tone="pink" icon={<User className={`${icon} fill-neo-cream`} strokeWidth={2.5} />} label={t('teacher.nav.me', 'Me')} />
      </Link>
    </InkPanel>
  );
}
