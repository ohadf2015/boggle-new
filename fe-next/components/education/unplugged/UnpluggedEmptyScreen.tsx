'use client';

import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import { classGapCardKind, type ClassGapSharePayload } from '@/lib/education/classGapShare';
import { ClassicUnpluggedExitLink } from '../ClassicUnpluggedExitLink';

/** What a projector reteach screen shows when the class missed nothing. */
export function UnpluggedEmptyScreen({
  payload,
  homeHref,
  testId,
  exitLabel,
}: {
  payload: ClassGapSharePayload;
  homeHref: string;
  testId: string;
  exitLabel: string;
}) {
  const { t } = useLanguage();
  return (
    <div
      data-testid={testId}
      className="fixed inset-0 z-40 overflow-hidden bg-neo-navy edu-sky:bg-edu-page flex items-center justify-center px-4"
    >
      <ClassicUnpluggedExitLink
        href={homeHref}
        label={exitLabel}
        className="absolute top-3 start-3"
      />
      <div className="w-full max-w-xl p-6 rounded-neo border-neo border-neo-cream edu-sky:border-edu-line bg-neo-navy-light edu-sky:bg-edu-surface shadow-hard text-center">
        <p className="text-neo-white edu-sky:text-edu-ink font-neo-body mb-4">{t(classGapCardKind(payload) === 'sweep' ? 'education.results.allFound' : 'eg2Fix.gap.empty')}</p>
        <Link
          href={homeHref}
          className="inline-flex items-center justify-center px-4 py-3 font-bold bg-neo-lime text-neo-black border-neo border-neo-black rounded-neo shadow-hard focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-neo-black"
        >
          {t('education.results.shareGapCta')}
        </Link>
      </div>
    </div>
  );
}
