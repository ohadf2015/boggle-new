'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { trackGrowthEvent } from '@/utils/growthTracking';

const AuthModal = dynamic(() => import('@/components/auth/AuthModal'), { ssr: false });

export function linkFailureNoticeKey(reason: string | null): string {
  if (reason === 'otp_expired') return 'auth.linkFailed.expired';
  if (reason === 'code_exchange_error') return 'auth.linkFailed.otherBrowser';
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
  const reported = useRef(false);

  const failed = searchParams?.get('auth_error') === 'true';
  const reason = searchParams?.get('reason') ?? null;

  useEffect(() => {
    if (!failed || loading || isAuthenticated || reported.current) return;
    reported.current = true;
    setOpen(true);
    trackGrowthEvent('auth_link_recovery_shown', { reason: reason ?? 'unknown' });
  }, [failed, loading, isAuthenticated, reason]);

  if (!open || isAuthenticated) return null;
  const teacherPage = /\/(teacher|education)(\/|$)/.test(pathname ?? '');

  return (
    <AuthModal
      isOpen
      audience={teacherPage ? 'teacher' : 'player'}
      notice={t(linkFailureNoticeKey(reason))}
      preferCode={reason === 'otp_expired' || reason === 'code_exchange_error'}
      onClose={() => {
        setOpen(false);
        dropAuthErrorParams();
      }}
    />
  );
}

export default AuthLinkRecovery;
