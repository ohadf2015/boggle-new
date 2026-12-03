'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTeacherActivationProgress } from '@/hooks/useTeacherActivationProgress';
import { ClassSetupInviteCode } from '@/components/education/ClassSetupInviteCode';
import { useInviteShare } from '@/components/education/useInviteShare';
import { NbDialogBody, NbDialogFooter } from '@/components/teacher/nb/NbDialog';
import { NB_PRIMARY } from '@/components/teacher/nb/nbStyles';
import { classroomJoinUrl, inviteLocale, joinAddressForDisplay } from '@/lib/education/classroomInvitePayload';
import { trackEduJoinCodeShown } from '@/lib/education/telemetry';

type T = (key: string, params?: Record<string, string | number>) => string;

export interface AssignmentShareHandoffProps {
  classroom: {
    id: string;
    name: string;
    join_code: string;
    language?: string | null;
  };
  onDone: () => void;
}

/**
 * Post-publish invite handoff for an empty classroom: right after creating an
 * assignment when 0 students have joined yet, surface the join code, QR, and
 * 1-tap share channels in place instead of closing the dialog on a fleeting toast.
 */
export function AssignmentShareHandoff({ classroom, onDone }: AssignmentShareHandoffProps) {
  const { t: rawT, language } = useLanguage();
  const t = rawT as T;
  const [origin, setOrigin] = useState(() =>
    typeof window !== 'undefined' && window.location.origin && window.location.origin !== 'null'
      ? window.location.origin
      : '',
  );
  useEffect(() => {
    if (!origin && typeof window !== 'undefined' && window.location.origin && window.location.origin !== 'null') {
      setOrigin(window.location.origin);
    }
  }, [origin]);

  const { markInviteCopied } = useTeacherActivationProgress();
  const share = useInviteShare(classroom, t, markInviteCopied);

  const trackedFor = useRef<string | null>(null);
  useEffect(() => {
    if (trackedFor.current === classroom.id) return;
    trackedFor.current = classroom.id;
    trackEduJoinCodeShown({ classroomId: classroom.id });
  }, [classroom.id]);

  const locale = inviteLocale(classroom.language, language);
  const joinUrl = origin ? classroomJoinUrl(origin, locale, classroom.join_code) : '';
  const displayHost = origin ? `${joinAddressForDisplay(origin)}/${locale}/join` : '';

  return (
    <>
      <NbDialogBody className="space-y-4">
        <div
          data-testid="assignment-share-handoff"
          className="flex items-start gap-2.5 rounded-neo border-2 border-edu-line bg-edu-tile px-3 py-2.5"
        >
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-edu-lime-ink" aria-hidden="true" />
          <p className="font-neo-body text-sm font-bold text-edu-ink">
            {t('teacher.assignment.shareReadyBody', { name: classroom.name })}
          </p>
        </div>

        <ClassSetupInviteCode
          code={classroom.join_code}
          className={classroom.name}
          joinUrl={joinUrl}
          displayHost={displayHost}
          onShare={(channel, payload) => share(channel, payload)}
          t={t}
        />
      </NbDialogBody>

      <NbDialogFooter data-testid="assignment-share-actions">
        <button
          type="button"
          data-testid="assignment-share-done"
          onClick={onDone}
          className={NB_PRIMARY}
        >
          {t('teacher.assignment.shareDone')}
        </button>
      </NbDialogFooter>
    </>
  );
}

export default AssignmentShareHandoff;
