'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MessagesSquare, X } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { NB_BLOCK, NB_PANEL, NB_SMALL } from '@/components/teacher/nb/nbStyles';
import { trackGrowthEvent } from '@/utils/growthTracking';

export const HOME_ROOM_CARD_KEY = 'lc_teacher_room_home_card_closed';

function closed(): boolean {
  try {
    return window.localStorage.getItem(HOME_ROOM_CARD_KEY) === '1';
  } catch {
    return false;
  }
}

/** Teacher Home: the way into the Teachers' room until the teacher closes it (the nav tab stays). No lime: Start a game is Home's one lime fill. */
export function HomeTeacherRoomCard() {
  const { t, language } = useLanguage();
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const show = !closed();
    setHidden(!show);
    if (show) trackGrowthEvent('teacher_community_entry_shown', { source: 'home' });
  }, []);

  if (hidden) return null;

  const close = () => {
    try {
      window.localStorage.setItem(HOME_ROOM_CARD_KEY, '1');
    } catch {
      /* storage off: hide for this visit */
    }
    setHidden(true);
  };
  const base = `/${language}/teacher/community`;

  return (
    <section data-testid="home-teacher-room" aria-labelledby="home-teacher-room-title" className={cn(NB_PANEL, 'relative flex min-w-0 flex-col gap-3 p-4 sm:p-5')}>
      <button type="button" onClick={close} aria-label={t('teacherRoom.entry.dismiss')} className="absolute end-2 top-2 inline-flex min-h-11 min-w-11 items-center justify-center">
        <X className="size-5" aria-hidden="true" />
      </button>
      <h2 id="home-teacher-room-title" className="flex items-center gap-2 pe-10 font-neo-display text-xl font-black">
        <MessagesSquare className="size-6 shrink-0" aria-hidden="true" />
        {t('teacherRoom.entry.homeTitle')}
      </h2>
      <p className="leading-relaxed">{t('teacherRoom.entry.homeBody')}</p>
      <div className="flex flex-wrap gap-2">
        <Link
          href={`${base}?compose=1&from=home`}
          onClick={() => trackGrowthEvent('teacher_community_entry_clicked', { source: 'home', action: 'share' })}
          className={cn(NB_SMALL, NB_BLOCK.yellow, 'min-h-11')}
        >
          {t('teacherRoom.entry.homeShare')}
        </Link>
        <Link
          href={`${base}?from=home`}
          onClick={() => trackGrowthEvent('teacher_community_entry_clicked', { source: 'home', action: 'open' })}
          className={cn(NB_SMALL, NB_BLOCK.navy, 'min-h-11')}
        >
          {t('teacherRoom.entry.homeOpen')}
        </Link>
      </div>
    </section>
  );
}
