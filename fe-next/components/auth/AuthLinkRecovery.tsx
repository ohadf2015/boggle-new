'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { forgetSignInEmail, recallSignInEmail } from '@/lib/auth/emailLinkMemory';
import { trackGrowthEvent } from '@/utils/growthTracking';

const AuthModal = dynamic(() => import('@/components/auth/AuthModal'), { ssr: false });

/** An email link failed, so the person has the inbox at hand: offer a code, not a password. */
const EMAIL_LINK_FAILURES = ['otp_expired', 'code_exchange_error', 'token_hash_error', 'link_reloaded'];

export function linkFailureNoticeKey(reason: string | null): string {
  if (reason === 'otp_expired') return 'auth.linkFailed.expired';
  if (reason === 'code_exchange_error') return 'auth.linkFailed.otherBrowser';
  if (reason === 'link_reloaded') return 'auth.linkFailed.reloaded';
  return 'auth.linkFailed.generic';
}

function dropAuthErrorParams(): void {
  const url = new URL(window.location.href);
  url.searchParams.delete('auth_error');
  url.searchParams.delete('reason');
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
}

/** A failed sign-in used to land on the page silently; this says why and reopens sign-in. */
export function AuthLinkRecovery() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { isAuthenticated, loading } = useAuth();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const reported = useRef(false);

  const failed = searchParams?.get('auth_error') === 'true';
  const reason = searchParams?.get('reason') ?? null;

  useEffect(() => {
    if (!failed || loading || isAuthenticated || reported.current) return;
    reported.current = true;
    setEmail(recallSignInEmail());
    setOpen(true);
    trackGrowthEvent('auth_link_recovery_shown', { reason: reason ?? 'unknown' });
  }, [failed, loading, isAuthenticated, reason]);

  useEffect(() => {
    if (isAuthenticated) forgetSignInEmail();
    else recallSignInEmail(); // drops an address older than an hour
  }, [isAuthenticated]);

  if (!open || isAuthenticated) return null;
  const teacherPage = /\/(teacher|education)(\/|$)/.test(pathname ?? '');

  return (
    <AuthModal
      isOpen
      audience={teacherPage ? 'teacher' : 'player'}
      notice={t(linkFailureNoticeKey(reason))}
      preferCode={EMAIL_LINK_FAILURES.includes(reason ?? '')}
      initialEmail={email}
      onClose={() => {
        setOpen(false);
        dropAuthErrorParams();
      }}
    />
  );
}

export default AuthLinkRecovery;
