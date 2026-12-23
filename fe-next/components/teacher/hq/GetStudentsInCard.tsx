"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import toast from "react-hot-toast";
import { AnimatePresence, m } from "framer-motion";
import { Check, Link2, MonitorUp, Printer } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";
import { classroomJoinUrl } from "@/lib/education/classroomInvitePayload";
import {
  trackEduFirstStudentJoined,
  trackEduJoinCodeCopied,
  trackEduJoinCodeShown,
} from "@/lib/education/telemetry";
import {
  captureTeacherOnboardingFunnel,
  TEACHER_ONBOARDING_FUNNEL_EVENTS,
  teacherFunnelPlan,
} from "@/lib/education/teacherOnboardingFunnel";
import { useTeacherPro } from "@/hooks/useTeacherPro";
import { useClassRoster } from "./useClassRoster";
import { RosterSeats } from "./RosterSeats";
import { useHqJuice } from "./useHqJuice";
import { useRisingCount } from "./useRisingCount";
import { STUDENT_GOAL } from "./studentGoal";
import { NB_BLOCK, NB_SMALL } from "../nb/nbStyles";
import { JoinCodeTile } from "./JoinCodeTile";
import { NeoButton } from '@/components/ui/button';

export interface HqClassroom {
  created_at?: string;
  id: string;
  name: string;
  join_code: string;
  member_count?: number;
}

export interface GetStudentsInCardProps {
  classroom: HqClassroom;
  onOpenProjector: () => void;
  className?: string;
}

/**
 * The second hero: getting the class IN. The code is the biggest type on the
 * deck (read from the back row), the link copies in one tap, the projector
 * (giant code + QR) in one more, and the roster fills seat by seat as students
 * arrive. Seats and the count come from ONE roster read and the count only
 * ever rises from the number already shown, so the two can never disagree
 * (a count-up restarting from 0 once read "1 joined" beside three seats).
 */
export function GetStudentsInCard({
  classroom,
  onOpenProjector,
  className,
}: GetStudentsInCardProps) {
  const { t, language } = useLanguage();
  const { reduced, sfx } = useHqJuice();
  const { hasPro, status, loading: proLoading } = useTeacherPro();
  const {
    students,
    arrivals,
    loading: rosterLoading,
  } = useClassRoster(classroom.id, t("teacher.classrooms.students.unknown"));
  const headingId = useId();
  const [copied, setCopied] = useState(false);
  // Read after mount: `window.location.origin` during SSR would hydrate a
  // different QR/link than the server rendered.
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);

  const joinUrl = origin
    ? classroomJoinUrl(origin, language, classroom.join_code)
    : "";
  const count = students.length;
  const empty = !rosterLoading && count === 0;
  // Steps up only when someone ARRIVES; the first read is simply true.
  const shownCount = useRisingCount(count, !reduced && arrivals.length > 0);
  const wide = useMediaQuery("(min-width: 1024px)");

  // Ding once per arrival batch, never on the first read (the hook guarantees
  // arrivals are empty then).
  const lastArrivals = useRef<string>("");
  useEffect(() => {
    const key = arrivals.join(",");
    if (!key || key === lastArrivals.current) return;
    lastArrivals.current = key;
    sfx.playPlayerJoinedSound();
  }, [arrivals, sfx]);

  const shownFor = useRef<string | null>(null);
  const prevCount = useRef<number | null>(null);
  const trackedClassroomId = useRef(classroom.id);
  if (trackedClassroomId.current !== classroom.id) {
    trackedClassroomId.current = classroom.id;
    shownFor.current = null;
    prevCount.current = null;
  }
  useEffect(() => {
    if (!empty) return;
    if (shownFor.current === classroom.id) return;
    shownFor.current = classroom.id;
    trackEduJoinCodeShown({ classroomId: classroom.id });
  }, [empty, classroom.id]);

  useEffect(() => {
    if (rosterLoading) return;
    if (prevCount.current === 0 && count >= 1) {
      trackEduFirstStudentJoined({ classroomId: classroom.id });
      // Onboarding-funnel step (teacher's own person; the server-side
      // edu_student_joined is the STUDENT's). `unknown` plan beats dropping
      // the event while the entitlement read is still in flight.
      captureTeacherOnboardingFunnel(TEACHER_ONBOARDING_FUNNEL_EVENTS.studentJoined, {
        locale: language,
        plan: teacherFunnelPlan({ hasPro, status, loading: proLoading }),
      });
    }
    prevCount.current = count;
  }, [rosterLoading, count, classroom.id, language, proLoading, hasPro, status]);

  const copyLink = useCallback(async () => {
    const url = classroomJoinUrl(
      window.location.origin,
      language,
      classroom.join_code,
    );
    try {
      await navigator.clipboard.writeText(url);
      trackEduJoinCodeCopied({ classroomId: classroom.id });
      sfx.playButtonClickSound();
      setCopied(true);
      toast.success(t("share.linkCopied"));
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error(t("share.codeCopyError"));
    }
  }, [classroom.id, classroom.join_code, language, sfx, t]);

  const openProjector = useCallback(() => {
    sfx.playButtonClickSound();
    onOpenProjector();
  }, [onOpenProjector, sfx]);

  const copyLabel = t("academy.hq.copyLink", "Copy link");
  const projectorLabel = t("academy.hq.openProjector", "Open projector");
  const projectorShort = t("eduShell.home.showCode", "Show code");

  const printLabel = t("teacher.joinSheet.printAria");
  const printHref = `/${language}/teacher/join-sheet?code=${encodeURIComponent(classroom.join_code ?? "")}&name=${encodeURIComponent(classroom.name ?? "")}`;

  const belowGoal = count < STUDENT_GOAL;
  const codeChars = Array.from(classroom.join_code ?? "");

  return (
    <section
      data-testid="hq-get-students-in"
      aria-labelledby={headingId}
      className={cn("@container flex flex-col gap-2.5 rounded-neo-lg border-[3px] border-neo-black bg-neo-yellow p-2.5 text-neo-black shadow-hard-lg sm:p-3.5", className)}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 id={headingId} className="whitespace-nowrap font-neo-body text-xs font-black uppercase leading-snug tracking-wide text-neo-black/75">
          {t("academy.hq.getStudentsIn", "Get students in")}
        </h3>
        <span
          data-testid="hq-join-status"
          title={t("academy.hq.codeReady", "Code ready")}
          className="hidden shrink-0 items-center gap-1.5 rounded-full border-2 border-neo-black bg-neo-cream px-2 py-0.5 font-neo-body text-xs font-black text-neo-black @md:inline-flex"
        >
          <span className="size-2 rounded-full bg-neo-black" aria-hidden="true" />
          <span>{t("academy.hq.codeReady", "Code ready")}</span>
        </span>
      </div>

      <div className="flex flex-col gap-2 @xl:flex-row @xl:items-center @xl:gap-3">
        <p
          data-testid="hq-join-code"
          dir="ltr"
          className="grid gap-1.5 @xl:flex-1"
          style={{ gridTemplateColumns: `repeat(${Math.max(codeChars.length, 1)}, minmax(0, 1fr))` }}
        >
          <span className="sr-only">{classroom.join_code}</span>
          {codeChars.map((ch, i) => (
            <JoinCodeTile
              key={`${ch}-${i}`}
              ch={ch}
              index={i}
              count={codeChars.length}
              data-testid="hq-join-code-tile"
              className="h-12 w-full min-w-0 rounded-neo border-[3px] border-neo-black bg-neo-cream font-neo-display text-2xl font-black uppercase text-neo-black shadow-hard @xl:h-14 @xl:text-3xl"
            />
          ))}
        </p>
        <div data-testid="hq-join-actions" className="flex gap-2 @xl:w-auto @xl:flex-col">
          <NeoButton variant="small" tone="navy" data-testid="hq-copy-link" onClick={copyLink} aria-label={copyLabel} title={copyLabel} className="min-w-0 flex-1 px-2">
            {copied ? <Check className="size-4 shrink-0" strokeWidth={3} aria-hidden="true" /> : <Link2 className="size-4 shrink-0" strokeWidth={3} aria-hidden="true" />}
            <span className="truncate">{copyLabel}</span>
          </NeoButton>
          <NeoButton variant="small" tone="cream" data-testid="hq-open-projector" onClick={openProjector} aria-label={projectorLabel} title={projectorLabel} className="min-w-0 flex-1 px-2">
            <MonitorUp className="size-4 shrink-0" strokeWidth={3} aria-hidden="true" />
            <span className="truncate">{projectorShort}</span>
          </NeoButton>
          <Link
            href={printHref}
            target="_blank"
            rel="noopener"
            data-testid="hq-print-join-sheet"
            aria-label={printLabel}
            title={printLabel}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-neo border-[3px] border-neo-black bg-neo-cream text-neo-black shadow-hard-sm hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan"
          >
            <Printer className="size-4" strokeWidth={3} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div
        data-testid="hq-roster-row"
        className={cn(
          "flex min-h-10 min-w-0 items-center gap-2.5 rounded-neo border-2 border-neo-black/40 bg-neo-cream/60 px-2.5 py-1",
          empty && "border-dashed",
        )}
      >
        {rosterLoading ? (
          <div data-testid="hq-roster-waiting" className="flex min-w-0 flex-1 items-center gap-2">
            <JoinedCount loading count={count} shown={shownCount} reduced={reduced} label={t("academy.hq.joinedLabel")} empty={t("academy.hq.nobodyYet")} />
          </div>
        ) : empty ? (
          <div data-testid="hq-first-student-panel" className="flex min-w-0 flex-1 items-center gap-2">
            {joinUrl ? (
              <span data-gr-block="" data-testid="hq-first-student-qr" className="hidden size-9 shrink-0 rounded-sm bg-edu-paper p-0.5 lg:block">
                <QRCodeSVG value={joinUrl} size={96} level="L" style={{ width: "100%", height: "100%" }} aria-hidden="true" />
              </span>
            ) : null}
            <p data-testid="hq-first-student-title" className="min-w-0 flex-1 text-balance font-neo-body text-sm font-black leading-snug text-neo-black">
              {t("academy.hq.firstStudentTitle", "Get your first student in")}
            </p>
            <GoalCount count={0} label={t("academy.hq.joinedGoal", { count: 0, goal: STUDENT_GOAL })} />
          </div>
        ) : (
          <>
            <RosterSeats
              students={students}
              arrivals={arrivals}
              reduced={reduced}
              seats={belowGoal ? STUDENT_GOAL : wide ? Math.min(count, 8) : Math.min(count, 4)}
              size={28}
              showNames={false}
              className="shrink-0"
            />
            {belowGoal ? (
              <GoalCount count={count} label={t("academy.hq.joinedGoal", { count, goal: STUDENT_GOAL })} />
            ) : (
              <JoinedCount
                loading={false}
                count={count}
                shown={shownCount}
                reduced={reduced}
                label={t("academy.hq.joinedLabel", "joined")}
                empty={t("academy.hq.nobodyYet", "No one yet. Share the code")}
              />
            )}
          </>
        )}
      </div>
    </section>
  );
}

/** The goal line ("1 joined, aim for 3"): the one count while the class is below its goal. */
function GoalCount({ count, label }: { count: number; label: string }) {
  return (
    <p
      data-testid="hq-joined-goal"
      aria-live="polite"
      className={cn(
        "min-w-0 font-neo-body text-sm font-bold leading-tight",
        count > 0 ? "text-neo-black" : "text-neo-black/70",
      )}
    >
      <span data-testid="hq-joined-goal-count" className="tabular-nums">{label}</span>
    </p>
  );
}

interface JoinedCountProps {
  loading: boolean;
  count: number;
  shown: number;
  reduced: boolean;
  label: string;
  empty: string;
}

/**
 * The one count on the card. Pessimistic while the first read is open
 * (pitfall class 1); a big "0" plus the nudge when empty; springs up a step
 * per arrival otherwise.
 */
function JoinedCount({ loading, count, shown, reduced, label, empty }: JoinedCountProps) {
  return (
    <p
      data-testid="hq-joined-count"
      aria-live="polite"
      className="flex min-w-0 items-baseline gap-1.5 font-neo-body text-sm font-bold leading-tight text-neo-black"
    >
      {loading ? (
        <span className="text-base text-neo-black/50">…</span>
      ) : (
        <>
          <AnimatePresence initial={false} mode="popLayout">
            <m.span
              key={shown}
              initial={reduced ? false : { scale: 1.8, y: -4 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 600, damping: 18 }}
              className={cn(
                "inline-block shrink-0 font-neo-display text-base font-black tabular-nums",
                count > 0 ? "text-neo-black" : "text-neo-black/60",
              )}
            >
              {shown}
            </m.span>
          </AnimatePresence>
          <span className="min-w-0">{count > 0 ? label : empty}</span>
        </>
      )}
    </p>
  );
}

export default GetStudentsInCard;
