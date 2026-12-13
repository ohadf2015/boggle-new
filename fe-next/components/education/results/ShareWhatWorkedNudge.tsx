'use client';

import { useEffect, useState } from 'react';
import { MessagesSquare, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { PRESS, type Translate } from '@/components/education/live/eduLiveStyles';

/** One prompt a day at most: a teacher runs several rounds a lesson. */
export const SHARE_NUDGE_KEY = 'lc_teacher_room_after_game_dismissed';

/** After a real round with students in it, never after a rehearsal. */
export function showShareWhatWorked(practice: boolean, students: number): boolean {
  return !practice && students > 0;
}

const today = () => new Date().toISOString().slice(0, 10);

function dismissedToday(): boolean {
  try {
    return window.localStorage.getItem(SHARE_NUDGE_KEY) === today();
  } catch {
    return false;
  }
}

const ROW_BUTTON =
  'inline-flex min-h-11 items-center gap-1.5 rounded-neo border-[3px] border-neo-cream/50 edu-sky:border-edu-line bg-neo-navy-light edu-sky:bg-edu-surface px-3 font-neo-display text-xs font-black text-neo-cream edu-sky:text-edu-ink shadow-hard';

/**
 * "Share what worked" in the Teachers' room, on the teacher's results screen. Opens in a new tab:
 * this screen is often projected in front of the class and must stay where it is.
 */
export function ShareWhatWorkedNudge({ language, t }: { language: string; t: Translate }) {
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const show = !dismissedToday();
    setHidden(!show);
    if (show) trackGrowthEvent('teacher_community_entry_shown', { source: 'after_game' });
  }, []);

  if (hidden) return null;

  const dismiss = () => {
    try {
      window.localStorage.setItem(SHARE_NUDGE_KEY, today());
    } catch {
      /* storage off: hide for this screen only */
    }
    setHidden(true);
  };

  return (
    <div data-testid="share-what-worked" className="flex flex-wrap items-center gap-2 rounded-neo-lg border-[3px] border-dashed border-neo-cream/50 edu-sky:border-edu-line px-3 py-2">
      <p className="min-w-0 flex-1 font-neo-body text-sm font-bold text-neo-cream/85 edu-sky:text-edu-ink/85">{t('teacherRoom.entry.afterGame')}</p>
      <a
        href={`/${language}/teacher/community?compose=1&from=after_game`}
        target="_blank"
        rel="noopener"
        onClick={() => trackGrowthEvent('teacher_community_entry_clicked', { source: 'after_game' })}
        className={cn(ROW_BUTTON, PRESS)}
      >
        <MessagesSquare className="size-4" aria-hidden="true" />
        {t('teacherRoom.entry.afterGameCta')}
      </a>
      <button type="button" onClick={dismiss} aria-label={t('teacherRoom.entry.dismiss')} className="inline-flex min-h-11 min-w-11 items-center justify-center text-neo-cream/70 edu-sky:text-edu-ink/70">
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
