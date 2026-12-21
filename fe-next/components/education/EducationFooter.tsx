'use client';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';

const linkClass =
  'inline-flex min-h-11 items-center px-1 text-sm font-semibold text-neo-white edu-sky:text-edu-ink underline-offset-4 hover:underline focus:outline-hidden focus-visible:ring-2 focus-visible:ring-neo-cyan';

/** Slim footer for education pages: legal + contact links and the student-data reassurance principals look for. */
export function EducationFooter() {
  const { t, language } = useLanguage();
  const href = (path: string) => `/${language}${path}`;
  return (
    <footer data-testid="education-footer" className="border-t-2 border-neo-cream/20 bg-neo-navy px-4 py-6 text-neo-white edu-sky:border-edu-line edu-sky:bg-edu-surface edu-sky:text-edu-ink">
      <div className="mx-auto flex max-w-lg flex-col items-center gap-2 text-center">
        <p className="text-sm text-neo-white/85 edu-sky:text-edu-ink/85">{t('education.access.footer_note')}</p>
        <nav className="flex flex-wrap items-center justify-center gap-x-4">
          <Link prefetch={false} href={href('/legal/privacy')} className={linkClass}>{t('legal.privacyPolicy')}</Link>
          <Link prefetch={false} href={href('/legal/terms')} className={linkClass}>{t('legal.termsOfService')}</Link>
          <Link prefetch={false} href={href('/legal/refund')} className={linkClass}>{t('legal.refundPolicy')}</Link>
          <Link prefetch={false} href={href('/contact')} className={linkClass}>{t('footer.contact')}</Link>
        </nav>
      </div>
    </footer>
  );
}
