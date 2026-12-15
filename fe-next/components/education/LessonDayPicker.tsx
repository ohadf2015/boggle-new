'use client';

import { useId, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PRESS } from '@/components/education/live/eduLiveStyles';
import { NB_BLOCK, NB_INPUT, NB_LINK, NB_SECONDARY } from '@/components/teacher/nb/nbStyles';
import { fromDatetimeLocal, toDatetimeLocal } from '@/lib/education/firstGamePlan';
import { nextLessonDays } from '@/lib/education/lessonPlan';

type T = (key: string, params?: Record<string, string | number>) => string;

const K = 'eduLiveRoom.hostResults.lessonPlan';
const LEAF = [NB_BLOCK.cyan, NB_BLOCK.pink, NB_BLOCK.purple];

export interface LessonDayPickerProps {
  language: string;
  timezone: string | null;
  saving: boolean;
  onPick: (at: Date) => void;
  t: T;
}

function isTomorrow(day: Date): boolean {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toDateString() === day.toDateString();
}

/** The next three school days as calendar leaves: one tap books. Any other date sits behind "another day". */
export function LessonDayPicker({ language, timezone, saving, onPick, t }: LessonDayPickerProps) {
  const timeId = useId();
  const dateId = useId();
  const [time, setTime] = useState('09:00');
  const [otherOpen, setOtherOpen] = useState(false);
  const [tapped, setTapped] = useState<number | null>(null);
  const days = nextLessonDays(new Date(), { language, timezone, time });
  const [when, setWhen] = useState(() => toDatetimeLocal(days[0]));
  const picked = fromDatetimeLocal(when);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={timeId} className="font-neo-body text-sm font-bold text-neo-cream/80 edu-sky:text-edu-ink/80">{t(`${K}.startsAt`)}</label>
        <input id={timeId} type="time" value={time} onChange={(e) => setTime(e.target.value)} className={cn(NB_INPUT, 'min-h-11 w-auto text-sm shadow-hard [color-scheme:light]')} />
      </div>

      <div className="grid max-w-xl grid-cols-3 gap-2 sm:gap-3">
        {days.map((day, i) => (
          <button
            key={day.toDateString()}
            type="button"
            data-testid={`lesson-plan-day-${i}`}
            disabled={saving}
            aria-label={new Intl.DateTimeFormat(language, { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }).format(day)}
            onClick={() => {
              setTapped(i);
              onPick(day);
            }}
            className={cn(
              PRESS,
              'flex min-w-0 flex-col overflow-hidden rounded-neo-lg border-[3px] border-neo-black bg-neo-cream text-center text-neo-black shadow-hard transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-70 motion-reduce:transition-none',
            )}
          >
            <span className={cn(LEAF[i % LEAF.length], 'w-full truncate border-0 border-b-[3px] border-neo-black px-1 py-1 font-neo-display text-sm font-black')}>
              {isTomorrow(day) ? t(`${K}.tomorrowShort`) : new Intl.DateTimeFormat(language, { weekday: 'short' }).format(day)}
            </span>
            <span className="grid min-h-14 place-items-center py-1 font-neo-display text-3xl font-black leading-none">
              {saving && tapped === i ? <Loader2 className="size-6 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : day.getDate()}
            </span>
          </button>
        ))}
      </div>

      {otherOpen ? (
        <div className="flex flex-col gap-1">
          <label htmlFor={dateId} className="font-neo-body text-xs font-bold text-neo-cream/80 edu-sky:text-edu-ink/80">{t(`${K}.pickLabel`)}</label>
          <div className="flex flex-wrap gap-2">
            <input id={dateId} type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} className={cn(NB_INPUT, 'min-w-0 grow basis-48 text-sm shadow-hard [color-scheme:light] w-auto')} />
            <button type="button" data-testid="lesson-plan-remind" disabled={saving || !picked} onClick={() => picked && onPick(picked)} className={NB_SECONDARY}>
              {t(`${K}.remind`)}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" data-testid="lesson-plan-other" onClick={() => setOtherOpen(true)} className={cn(NB_LINK, '-ms-2 self-start')}>
          {t(`${K}.otherDay`)}
        </button>
      )}
    </div>
  );
}

export default LessonDayPicker;
