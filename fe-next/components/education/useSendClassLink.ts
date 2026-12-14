'use client';

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { trackClassLinkClicked, trackClassLinkResult, trackClassLinkShown, type ClassLinkSource } from '@/lib/education/classLinkTelemetry';

export type ClassLinkStatus = { kind: 'idle' | 'sending' | 'error' } | { kind: 'sent' | 'already'; email: string };

/** One "email me my class link" button's state: shown once per class, tap, result (POST /api/education/class-link). */
export function useSendClassLink(classroomId: string, source: ClassLinkSource) {
  const { language } = useLanguage();
  const [status, setStatus] = useState<ClassLinkStatus>({ kind: 'idle' });
  const shownFor = useRef<string | null>(null);

  useEffect(() => {
    if (shownFor.current === classroomId) return;
    shownFor.current = classroomId;
    setStatus({ kind: 'idle' });
    trackClassLinkShown({ classroomId, source });
  }, [classroomId, source]);

  const send = async () => {
    trackClassLinkClicked({ classroomId, source });
    setStatus({ kind: 'sending' });
    try {
      const res = await fetch('/api/education/class-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classroomId, locale: language }),
      });
      const body = (await res.json().catch(() => null)) as { ok?: boolean; already?: boolean; sentTo?: string } | null;
      if (!res.ok || body?.ok !== true || !body.sentTo) throw new Error(`class link send failed: ${res.status}`);
      const kind = body.already ? 'already' : 'sent';
      setStatus({ kind, email: body.sentTo });
      trackClassLinkResult({ classroomId, source, result: kind });
    } catch {
      setStatus({ kind: 'error' });
      trackClassLinkResult({ classroomId, source, result: 'failed' });
    }
  };

  return { status, send, done: status.kind === 'sent' || status.kind === 'already' };
}
