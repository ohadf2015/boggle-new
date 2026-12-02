"use client";

import { useState, type ReactNode } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { EducationShell } from "@/components/education/shell/EducationShell";
import { ProGate } from "@/components/teacher/ProGate";
import type { FreeWeekStatus } from "@/components/teacher/analytics/free/FreeWeekInsight";
import { ReportsSkeleton } from "@/components/teacher/routeLoading/TeacherSkeletons";
import { ReportsLockedTitle } from "./ReportsLockedTitle";

export function ReportsProGate({ children }: { children: ReactNode }) {
  const [week, setWeek] = useState<FreeWeekStatus>("pending");
  return (
    <ProGate
      feature="reports"
      ctaKey="teacher.proGate.reports.cta"
      polarTrialPlacement="reports_teaser"
      tone="calm"
      quiet={week === "empty"}
      whileChecking={<ReportsChecking />}
      lockedTitle={<ReportsLockedTitle onWeekStatus={setWeek} />}
    >
      {children}
    </ProGate>
  );
}

/** The entitlement check: the same placeholder the route fallback shows, so nothing re-lays out between them. */
function ReportsChecking() {
  const { t } = useLanguage();
  return (
    <div data-testid="reports-checking" aria-busy="true">
      <span className="sr-only" role="status">
        {t("teacher.reports.loadingClassrooms")}
      </span>
      <ReportsSkeleton />
    </div>
  );
}
