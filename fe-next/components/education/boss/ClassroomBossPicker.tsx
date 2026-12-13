'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Lock, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { hasProAccess } from '@/lib/education/teacherPlanGate';
import { CLASSROOM_BOSS_IDS, FREE_CLASSROOM_BOSS_ID, type ClassroomBossId } from '@/shared/types/classroomBoss';
import { bossImage, bossNameKey } from './bossArt';
import { BossPreviewSheet } from './BossPreviewSheet';
import { useBossTry } from './useBossTry';

interface ClassroomBossPickerProps {
  value: ClassroomBossId;
  onChange: (id: ClassroomBossId) => void;
  /** The locked boss a free teacher armed for her one free class game. */
  tryBossId?: ClassroomBossId | null;
  onTry?: (id: ClassroomBossId) => void;
  classroomName?: string;
}

function BossPreview({ bossId, classroomName, onTry, onClose }: { bossId: ClassroomBossId; classroomName?: string; onTry: (id: ClassroomBossId) => void; onClose: () => void }) {
  const { tries, retry } = useBossTry(bossId);
  return <BossPreviewSheet bossId={bossId} classroomName={classroomName} tries={tries} onRetry={retry} onTry={onTry} onClose={onClose} />;
}

/** Teacher-only boss choice: free fights the Lexicon Dragon, Pro picks any of the ten. A locked boss opens its preview with one free class try. */
export function ClassroomBossPicker({ value, onChange, tryBossId = null, onTry, classroomName }: ClassroomBossPickerProps) {
  const { t, language } = useLanguage();
  const { hasPro, loading, accessTrialExpires } = useTeacherPro();
  const [preview, setPreview] = useState<ClassroomBossId | null>(null);
  const [nowMs] = useState(() => Date.now());
  // Unresolved entitlement renders locked: never paint unlocked and then yank it (pitfall class 1).
  const access = hasProAccess({ hasPro, accessTrialExpires: accessTrialExpires ?? null }, nowMs);
  const unlocked = access && !loading;
  const armed = !unlocked && tryBossId && tryBossId === value ? tryBossId : null;
  const shown = unlocked || value === FREE_CLASSROOM_BOSS_ID || value === armed ? value : FREE_CLASSROOM_BOSS_ID;
  const freeTeacher = !loading && !access;
  useEffect(() => {
    if (freeTeacher && value !== FREE_CLASSROOM_BOSS_ID && value !== tryBossId) onChange(FREE_CLASSROOM_BOSS_ID);
  }, [freeTeacher, value, tryBossId, onChange]);

  return (
    <section data-testid="boss-picker" className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-neo-display text-sm font-bold text-edu-ink">{t('classroomBoss.picker.title')}</h3>
        {freeTeacher && (
          <Link
            href={`/${language}/teacher/upgrade`}
            data-testid="boss-picker-pro"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-neo border-2 border-edu-line bg-transparent px-2.5 py-0.5 font-neo-display text-xs font-bold text-edu-ink transition-colors hover:border-edu-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-edu-line"
          >
            <Lock className="size-3" strokeWidth={3} aria-hidden="true" />
            {t('classroomBoss.picker.unlock')}
          </Link>
        )}
      </div>
      <div role="radiogroup" aria-label={t('classroomBoss.picker.title')} className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-2">
        {CLASSROOM_BOSS_IDS.map((id) => {
          const locked = !unlocked && id !== FREE_CLASSROOM_BOSS_ID && id !== armed;
          const selected = id === shown;
          const name = t(bossNameKey(id));
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-disabled={locked && !onTry}
              aria-label={locked ? t('classroomBoss.picker.lockedName', { name }) : name}
              data-testid={`boss-option-${id}`}
              onClick={() => {
                if (!locked && id !== armed) onChange(id);
                else if (!loading && onTry) setPreview(id);
              }}
              className={cn(
                'relative w-[76px] shrink-0 snap-start rounded-neo border-[3px] bg-edu-surface p-1 text-center transition-[transform,box-shadow] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neo-lime',
                selected ? 'border-neo-lime' : 'border-edu-line hover:border-edu-line',
                locked && !onTry ? 'cursor-not-allowed' : 'active:scale-[0.97]',
              )}
            >
              <span className="relative block aspect-square overflow-hidden rounded-[8px] bg-neo-purple-dark">
                <Image src={bossImage(id)} alt="" fill sizes="72px" className={cn('object-cover object-top', locked && 'opacity-45 grayscale')} />
                {locked && (
                  <span className="absolute end-1 top-1 grid size-5 place-items-center rounded-full border-2 border-edu-line bg-edu-surface" aria-hidden="true">
                    <Lock className="size-2.5 text-edu-ink" strokeWidth={3} />
                  </span>
                )}
                {id === armed && (
                  <span data-testid={`boss-option-${id}-try`} className="absolute inset-x-0 bottom-0 bg-edu-surface/90 py-0.5 text-[10px] font-bold leading-tight text-edu-ink">
                    {t('classroomBoss.preview.armed')}
                  </span>
                )}
                {selected && (
                  <span className="absolute end-1 top-1 grid size-5 place-items-center rounded-full border-2 border-neo-lime bg-edu-surface" aria-hidden="true">
                    <Check className="size-3 text-edu-ink" strokeWidth={4} />
                  </span>
                )}
              </span>
              <span dir="auto" className={cn('mt-1 block truncate text-xs font-bold leading-tight', locked ? 'text-edu-ink/50' : 'text-edu-ink')}>
                {name}
              </span>
            </button>
          );
        })}
      </div>
      {!loading && (
        <p data-testid="boss-picker-hint" className="text-xs font-bold text-edu-ink/60">
          {t(access ? 'classroomBoss.picker.proHint' : 'classroomBoss.picker.freeHint')}
        </p>
      )}
      {preview && onTry && (
        <BossPreview
          bossId={preview}
          classroomName={classroomName}
          onClose={() => setPreview(null)}
          onTry={(id) => {
            setPreview(null);
            onTry(id);
          }}
        />
      )}
    </section>
  );
}
