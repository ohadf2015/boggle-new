'use client';

import { PracticeRunPanel } from '@/components/education/live/PracticeRunPanel';
import { useLanguage } from '@/contexts/LanguageContext';
import type { Translate } from '@/components/education/live/eduLiveStyles';

const noop = () => {};

/** The practice run with its class-link band, for a class that exists (no socket: the frame shows the bare student page). */
export function PracticeRunPreview() {
  const { t, language } = useLanguage();
  return <PracticeRunPanel gameCode="QX7K2M" language={language} joined started ended={false} open onOpenChange={noop} onExit={noop} t={t as Translate} classroomId="11111111-1111-4111-8111-111111111111" />;
}
