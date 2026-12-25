'use client';
import { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { LinkPendingMark } from '@/components/ui/LinkPendingMark';
import { LINK_PENDING } from '@/components/ui/linkPending';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { QuickLanguageSwitcher } from '@/components/QuickLanguageSwitcher';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { educationHomeFor } from '@/lib/navigation/educationBackHref';
import { ForSchoolsLink } from '@/components/education/ForSchoolsLink';

const AuthModal = dynamic(() => import('@/components/auth/AuthModal'), { ssr: false });

export function LandingHeader({ showStart = true, accessFrom }: { showStart?: boolean; accessFrom?: string }) {
  const { t, language } = useLanguage();
  const { isAuthenticated } = useAuth();
  const [signInOpen, setSignInOpen] = useState(false);
  const accessHref = accessFrom
    ? `/${language}/education/access?from=${encodeURIComponent(accessFrom)}`
    : `/${language}/education/access`;

  return (
    <header className="sticky top-0 z-40 border-b-2 border-neo-cream/40 edu-sky:border-edu-line bg-neo-navy edu-sky:bg-edu-surface">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:h-16 sm:gap-3 sm:px-6 lg:px-8">
        <Link
          href={educationHomeFor(language, null)}
          data-testid="landing-header-home"
          aria-label={t('eg2Land.header.home')}
          className="flex min-w-0 shrink items-center gap-1.5 rounded-sm focus:outline-hidden focus-visible:ring-2 focus-visible:ring-neo-cyan"
        >
          <span className="truncate font-neo-display text-base font-black uppercase tracking-tight text-neo-white edu-sky:text-edu-ink min-[400px]:text-lg sm:text-xl">
            LexiClash
          </span>
          <span className="hidden shrink-0 -rotate-2 rounded-neo-sm border-2 border-neo-black bg-neo-lime px-1.5 py-0.5 font-neo-display text-xs font-black uppercase leading-none text-neo-navy shadow-hard-sm min-[400px]:inline-block">
            {t('eg2Land.header.tag')}
          </span>
        </Link>

        <div className="ms-auto flex shrink-0 items-center gap-1.5 sm:gap-3">
          <QuickLanguageSwitcher compact />
          <Link
            href={`/${language}`}
            data-testid="landing-header-play"
            className="hidden min-h-11 items-center px-1 font-neo-display text-sm font-bold text-neo-white edu-sky:text-edu-ink underline-offset-4 hover:underline focus:outline-hidden focus-visible:ring-2 focus-visible:ring-neo-cyan md:inline-flex"
          >
            {t('education.access.nav_play')}
          </Link>
          <Link
            href={`/${language}/teacher/upgrade`}
            data-testid="landing-header-pricing"
            className="hidden min-h-11 items-center px-1 font-neo-display text-sm font-bold text-neo-white edu-sky:text-edu-ink underline-offset-4 hover:underline focus:outline-hidden focus-visible:ring-2 focus-visible:ring-neo-cyan md:inline-flex"
          >
            {t('education.access.nav_pricing')}
          </Link>
          <ForSchoolsLink
            placement="education_header"
            className="hidden min-h-11 items-center gap-1.5 px-1 font-neo-display text-sm font-bold text-neo-white edu-sky:text-edu-ink underline-offset-4 hover:underline focus:outline-hidden focus-visible:ring-2 focus-visible:ring-neo-cyan md:inline-flex"
          />
          {!isAuthenticated && (
            <button
              type="button"
              data-testid="education-sign-in"
              onClick={() => {
                trackGrowthEvent('landing_cta_clicked', { cta: 'education_sign_in' });
                setSignInOpen(true);
              }}
              className="min-h-11 px-1 font-neo-display text-sm font-bold text-neo-white edu-sky:text-edu-ink underline-offset-4 hover:underline focus:outline-hidden focus-visible:ring-2 focus-visible:ring-neo-cyan"
            >
              {t('auth.signIn')}
            </button>
          )}
          {showStart && (
            <Link
              href={accessHref}
              data-testid="landing-header-start"
              onClick={() => trackGrowthEvent('landing_cta_clicked', { cta: 'education_header_start' })}
              className={`${LINK_PENDING} inline-flex min-h-11 items-center whitespace-nowrap rounded-neo border-2 border-neo-cream/40 edu-sky:border-edu-line bg-transparent edu-sky:bg-transparent px-2.5 font-neo-display text-sm font-bold text-neo-white edu-sky:text-edu-ink transition-colors duration-150 hover:bg-neo-white/10 edu-sky:hover:bg-edu-ink/10 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-neo-cyan motion-reduce:transition-none sm:px-4`}
            >
              {t('eg2Land.header.start')}
              <LinkPendingMark className="bg-neo-navy edu-sky:bg-edu-surface" />
            </Link>
          )}
        </div>
      </div>
      {signInOpen && (
        <AuthModal
          isOpen
          onClose={() => setSignInOpen(false)}
          initialMode="signin"
          audience="teacher"
          signupHref={accessFrom ? accessHref : undefined}
        />
      )}
    </header>
  );
}

export default LandingHeader;
