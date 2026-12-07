'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { teacherHostHref, parseHostMode } from '@/lib/education/teacherHostHref';
import { NUDGE_WINDOW, fetchRepeatRounds, repeatSlots, type RepeatClient, type RepeatSlot } from '@/lib/education/repeatClass';
import { trackRepeatClassNudgeClicked, trackRepeatClassNudgeShown } from '@/lib/education/repeatClassTelemetry';
import { cn } from '@/lib/utils';

type T = (key: string, params?: Record<string, string | number>) => string;

const POLL_MS = 5 * 60_000;

function lastTimeLabel(ms: number, language: string): string {
  try {
    return new Intl.DateTimeFormat(language, { weekday: 'long', hour: 'numeric', minute: '2-digit' }).format(new Date(ms));
  } catch {
    return new Date(ms).toLocaleString();
  }
}

/**
 * "Same class, same time?": around the weekday and hour a class played last week (or the week before), Home offers
 * to start that class again in last time's mode, one tap. Prefers the class the teacher is looking at.
 */
export function RepeatClassNudge({
  classrooms,
  selectedId,
  language,
  t,
  nowMs,
}: {
  classrooms: ReadonlyArray<{ id: string; name: string }>;
  selectedId: string;
  language: string;
  t: T;
  nowMs?: number;
}) {
  const idsKey = classrooms.map((c) => c.id).sort().join(',');
  const [slot, setSlot] = useState<RepeatSlot | null>(null);
  const shown = useRef<string | null>(null);

  useEffect(() => {
    const ids = idsKey ? idsKey.split(',') : [];
    if (ids.length === 0) {
      setSlot(null);
      return;
    }
    let cancelled = false;
    const load = () => {
      const now = nowMs ?? Date.now();
      fetchRepeatRounds(supabase as unknown as RepeatClient, ids, now)
        .then((rounds) => {
          if (cancelled) return;
          const slots = repeatSlots(rounds, now, NUDGE_WINDOW);
          setSlot(slots.find((s) => s.classroomId === selectedId) ?? slots[0] ?? null);
        })
        .catch(() => {
          if (!cancelled) setSlot(null);
        });
    };
    load();
    const timer = setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [idsKey, selectedId, nowMs]);

  const room = slot ? classrooms.find((c) => c.id === slot.classroomId) : undefined;

  useEffect(() => {
    if (!slot || !room || shown.current === slot.classroomId) return;
    shown.current = slot.classroomId;
    trackRepeatClassNudgeShown({ classroomId: slot.classroomId, weeksAgo: slot.weeksAgo });
  }, [slot, room]);

  if (!slot || !room) return null;
  const mode = parseHostMode(slot.gameMode) ?? undefined;

  return (
    <RepeatClassCard
      title={t('eduShell.home.repeatNudgeTitle')}
      last={t('eduShell.home.repeatNudgeLast', { when: lastTimeLabel(slot.lastStartMs, language), count: slot.players })}
      cta={t('eduShell.home.repeatNudgeCta', { name: room.name })}
      href={teacherHostHref(language, { classroomId: slot.classroomId, mode })}
      onStart={() => trackRepeatClassNudgeClicked({ classroomId: slot.classroomId, weeksAgo: slot.weeksAgo })}
    />
  );
}

/** The card itself: a cyan panel with last time's line and one lime Start button. */
export function RepeatClassCard({ title, last, cta, href, onStart }: { title: string; last: string; cta: string; href: string; onStart?: () => void }) {
  return (
    <section
      data-testid="repeat-class-nudge"
      className="flex w-full flex-col gap-3 rounded-neo border-3 border-neo-black bg-neo-cyan p-4 text-neo-navy shadow-hard sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="min-w-0">
        <h2 className="font-neo-display text-xl font-black uppercase leading-tight">{title}</h2>
        <p className="mt-1 text-base font-bold [overflow-wrap:anywhere]">{last}</p>
      </div>
      <Link
        href={href}
        onClick={onStart}
        className={cn(
          'inline-flex min-h-12 shrink-0 items-center justify-center rounded-neo border-3 border-neo-black bg-neo-lime px-5 py-2 text-center font-neo-display text-lg font-black leading-tight text-neo-navy shadow-hard [overflow-wrap:anywhere]',
          'transition-transform hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-neo-navy',
        )}
      >
        {cta}
      </Link>
    </section>
  );
}
