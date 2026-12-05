'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { HIDDEN_ACHIEVEMENTS } from '@/lib/achievements/hiddenAchievements';
import { getEarnedIds } from '@/lib/achievements/hiddenAchievementState';

/**
 * Secret board achievements on the profile: found ones show, the rest stay a
 * "?" so the shelf hints there is more to find without saying how. Earned
 * secrets live on this device, so the shelf reads them after mount and shows
 * nothing until then (no server/client mismatch, no flash of a wrong count).
 */
export function SecretsShelf() {
  const { t } = useLanguage();
  const [earned, setEarned] = useState<Set<string> | null>(null);

  useEffect(() => {
    setEarned(new Set(getEarnedIds()));
  }, []);

  if (!earned) return null;
  const found = HIDDEN_ACHIEVEMENTS.filter((a) => earned.has(a.id)).length;

  return (
    <section
      data-testid="secrets-shelf"
      aria-label={t('hiddenAchievement.shelf', 'Secrets found: {found} of {total}', {
        found: String(found),
        total: String(HIDDEN_ACHIEVEMENTS.length),
      })}
      className="mb-4 rounded-neo border-neo border-neo-black bg-neo-navy-light p-4 shadow-hard"
    >
      <h3 className="mb-3 text-sm font-black uppercase tracking-widest text-neo-white">
        {t('hiddenAchievement.shelf', 'Secrets found: {found} of {total}', {
          found: String(found),
          total: String(HIDDEN_ACHIEVEMENTS.length),
        })}
      </h3>
      <ul className="flex flex-wrap gap-2">
        {HIDDEN_ACHIEVEMENTS.map((a) => {
          const has = earned.has(a.id);
          return (
            <li
              key={a.id}
              data-earned={has ? '' : undefined}
              title={has ? t(a.titleKey) : undefined}
              className={
                has
                  ? 'flex h-11 w-11 items-center justify-center rounded-xl border-2 border-neo-black bg-neo-lime text-xl shadow-hard-sm'
                  : 'flex h-11 w-11 items-center justify-center rounded-xl border-2 border-neo-black bg-neo-navy text-lg font-black text-neo-white/50'
              }
            >
              {has ? (
                <>
                  <span aria-hidden>{a.emoji}</span>
                  <span className="sr-only">{t(a.titleKey)}</span>
                </>
              ) : (
                <span aria-hidden>?</span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default SecretsShelf;
