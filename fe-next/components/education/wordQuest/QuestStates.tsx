'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { QUEST_MASCOT, QUEST_PRIMARY, QUEST_SECONDARY, QuestFrame, QuestHeader } from './QuestChrome';

export function QuestLoading({ onExit }: { onExit: () => void }) {
  const { t } = useLanguage();
  return (
    <QuestFrame testId="quest-screen" header={<QuestHeader onExit={onExit} />}>
      <div role="status" data-testid="quest-loading" className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- static mascot art */}
        <img src={QUEST_MASCOT.detective} alt="" className="size-32 object-contain motion-safe:animate-pulse" />
        <p className="font-neo-display text-xl font-black">{t('wordQuest.loading', 'Packing your quest…')}</p>
      </div>
    </QuestFrame>
  );
}

export function QuestNotice({
  testId,
  heading,
  body,
  onExit,
  action,
}: {
  testId: string;
  heading: string;
  body: string;
  onExit: () => void;
  action?: { label: string; onClick: () => void };
}) {
  const { t } = useLanguage();
  return (
    <QuestFrame testId="quest-screen" header={<QuestHeader onExit={onExit} />}>
      <div data-testid={testId} className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- static mascot art */}
        <img src={QUEST_MASCOT.cheer} alt="" className="size-32 object-contain" />
        <h1 className="font-neo-display text-3xl font-black leading-tight">{heading}</h1>
        <p className="max-w-sm font-neo-body text-base font-bold">{body}</p>
        {action && (
          <button type="button" onClick={action.onClick} className={QUEST_PRIMARY}>
            {action.label}
          </button>
        )}
        <button type="button" onClick={onExit} className={action ? QUEST_SECONDARY : QUEST_PRIMARY}>
          {t('academy.modes.backToAcademy', 'Back to Academy')}
        </button>
      </div>
    </QuestFrame>
  );
}
