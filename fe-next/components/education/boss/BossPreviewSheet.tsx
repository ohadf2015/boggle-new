'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { Loader2, RotateCcw } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { EDU_BUTTON } from '@/components/education/eduNeoStyles';
import { ProOfferCompactLink } from '@/components/education/results/ProOfferCompactLink';
import { resolveProOffer } from '@/lib/education/pro/proOfferCopy';
import { resultsTrialCopy } from '@/lib/education/pro/trialCtaCopy';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { CLASSROOM_BOSS_IDS, type ClassroomBossId } from '@/shared/types/classroomBoss';
import { bossImage, bossNameKey } from './bossArt';

export const BOSS_PREVIEW_PLACEMENT = 'boss_preview' as const;

export type BossTriesState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; usedAt: string | null };

interface BossPreviewSheetProps {
  bossId: ClassroomBossId;
  classroomName?: string;
  tries: BossTriesState;
  onRetry: () => void;
  onTry: (id: ClassroomBossId) => void;
  onClose: () => void;
}

function formatDay(iso: string, language: string): string {
  try {
    return new Intl.DateTimeFormat(language, { dateStyle: 'medium' }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

/** Teacher-only preview of a locked boss: one free class game with it, or Pro for all of them. */
export function BossPreviewSheet({ bossId, classroomName, tries, onRetry, onTry, onClose }: BossPreviewSheetProps) {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const pro = useTeacherPro();
  const boss = t(bossNameKey(bossId));
  const usedAt = tries.status === 'ready' ? tries.usedAt : null;
  const canTry = tries.status === 'ready' && !usedAt;
  const offer = resolveProOffer(language, pro, resultsTrialCopy(language));

  const tracked = useRef(false);
  useEffect(() => {
    if (tracked.current || tries.status === 'loading') return;
    tracked.current = true;
    trackGrowthEvent('boss_preview_opened', {
      boss: bossId,
      locked: true,
      tried: tries.status === 'ready' ? !!tries.usedAt : null,
      surface: 'lobby',
      mode: 'classic',
    });
  }, [tries, bossId]);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent data-testid="boss-preview" closeButtonLabel={t('classroomBoss.preview.close')} className="flex max-h-[88dvh] flex-col gap-3 p-4">
        <div className="flex items-center gap-3 pe-8">
          <span data-testid="boss-preview-art" className="relative block size-24 shrink-0 overflow-hidden rounded-neo border-[3px] border-edu-line bg-neo-purple-dark">
            <Image src={bossImage(bossId)} alt="" fill sizes="96px" className="object-cover object-top" />
          </span>
          <div className="min-w-0">
            <DialogTitle dir="auto" className="font-neo-display text-2xl font-black leading-tight text-edu-ink">{boss}</DialogTitle>
            <DialogDescription data-testid="boss-preview-tagline" className="font-neo-body text-sm font-bold text-edu-ink">
              {t(`classroomBoss.preview.tagline.${bossId}`)}
            </DialogDescription>
          </div>
        </div>
        <p className="font-neo-body text-sm text-edu-ink/80">{t('classroomBoss.preview.sameFight')}</p>

        {tries.status === 'loading' && (
          <p data-testid="boss-preview-loading" role="status" className="flex min-h-14 items-center gap-2 font-neo-body text-sm font-bold text-edu-ink/70">
            <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            {t('classroomBoss.preview.loading')}
          </p>
        )}
        {tries.status === 'error' && (
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-neo-body text-sm font-bold text-edu-ink">{t('classroomBoss.preview.loadError')}</p>
            <button type="button" data-testid="boss-preview-retry" onClick={onRetry} className={EDU_BUTTON.small}>
              <RotateCcw className="size-4" aria-hidden="true" />
              {t('classroomBoss.preview.retry')}
            </button>
          </div>
        )}
        {canTry && (
          <>
            <button type="button" data-testid="boss-preview-try" onClick={() => onTry(bossId)} className={`${EDU_BUTTON.primary} w-full`}>
              {classroomName
                ? t('classroomBoss.preview.tryCta', { boss, className: classroomName })
                : t('classroomBoss.preview.tryCtaNoClass', { boss })}
            </button>
            <p className="font-neo-body text-xs text-edu-ink/70">{t('classroomBoss.preview.freeTryNote')}</p>
          </>
        )}
        {usedAt && (
          <p data-testid="boss-preview-used" className="font-neo-body text-sm font-bold text-edu-ink">
            {t('classroomBoss.preview.usedOn', { boss, date: formatDay(usedAt, language) })}
          </p>
        )}
        {tries.status !== 'loading' && pro.known && (
          <div className="flex flex-col gap-1">
            <ProOfferCompactLink
              label={t('classroomBoss.preview.unlockAll', { count: CLASSROOM_BOSS_IDS.length })}
              placement={BOSS_PREVIEW_PLACEMENT}
              language={language}
              cta={offer.cta}
              offer={offer.offer}
              userId={user?.id ?? null}
              variant={usedAt ? 'primary' : undefined}
              href={`/${language}/teacher/upgrade?source=${BOSS_PREVIEW_PLACEMENT}`}
              className={usedAt ? `${EDU_BUTTON.primary} w-full self-stretch no-underline edu-sky:text-neo-black edu-sky:hover:text-neo-black` : 'text-edu-ink hover:text-edu-ink edu-sky:text-edu-ink edu-sky:hover:text-edu-ink'}
            />
            <p className="font-neo-body text-xs text-edu-ink/70">{offer.note}</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
