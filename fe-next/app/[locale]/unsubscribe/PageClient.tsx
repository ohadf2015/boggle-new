'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { m } from 'framer-motion';
import { Mail, CheckCircle, XCircle, ArrowLeft, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { PageLoader } from '@/components/ui/PageLoader';

type Status = 'loading' | 'success' | 'error' | 'manage';

const buttonClass = cn(
  'flex-1 px-6 py-3 rounded-neo border-3 border-neo-black font-black uppercase tracking-wide transition-[translate,scale,rotate,transform,box-shadow,background-color]',
  'shadow-hard hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-hard-lg',
  'active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
);

/**
 * Where an email's unsubscribe link lands.
 *
 * - `?success=true` / `?error=…`: the API route already did the work (browser).
 * - `?token=…`: the Android app opens email links itself (App Links), so the page
 *   unsubscribes here instead of client-routing to an API route.
 * - No params (a settings link, or a link that lost its query): nothing failed,
 *   so explain where to manage emails instead of showing an error.
 */
export default function UnsubscribePageClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { t, language } = useLanguage();

  const [status, setStatus] = useState<Status>('loading');

  useEffect(() => {
    const token = searchParams.get('token');
    if (searchParams.get('success') === 'true') {
      setStatus('success');
      return undefined;
    }
    if (searchParams.get('error')) {
      setStatus('error');
      return undefined;
    }
    if (!token) {
      setStatus('manage');
      return undefined;
    }

    let cancelled = false;
    setStatus('loading');
    fetch(`/api/email/unsubscribe?token=${encodeURIComponent(token)}`, { method: 'POST' })
      .then((res) => { if (!cancelled) setStatus(res.ok ? 'success' : 'error'); })
      .catch(() => { if (!cancelled) setStatus('error'); });
    return () => { cancelled = true; };
  }, [searchParams]);

  const handleBackToGame = () => router.push(`/${language}`);
  const handleProfile = () => router.push(`/${language}/profile`);

  const backButton = (color: string) => (
    <Button onClick={handleBackToGame} className={cn(buttonClass, color)}>
      <ArrowLeft className="me-2 rtl:rotate-180" />
      {t('unsubscribe.backToGame')}
    </Button>
  );

  const manageButton = (
    <Button onClick={handleProfile} className={cn(buttonClass, 'bg-neo-cyan text-neo-black hover:bg-neo-cyan/90')}>
      <Settings className="me-2" />
      {t('unsubscribe.manageButton')}
    </Button>
  );

  return (
    <div className="flex-1 flex flex-col bg-neo-navy text-neo-white items-center justify-center p-4">
      <m.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full"
      >
        <div
          className="bg-neo-navy-light/50 border-4 border-neo-black rounded-neo shadow-hard-lg p-8 text-center"
          data-testid={`unsubscribe-${status}`}
        >
          {status === 'loading' ? (
            <PageLoader size="md" text={t('unsubscribe.processing')} />
          ) : status === 'success' ? (
            <>
              <div className="inline-flex items-center justify-center w-20 h-20 bg-neo-lime border-4 border-neo-black rounded-full mb-6 text-neo-black">
                <CheckCircle className="w-10 h-10" />
              </div>
              <h1 className="text-2xl font-black text-neo-white mb-4">{t('unsubscribe.successTitle')}</h1>
              <p className="text-neo-white mb-6">{t('unsubscribe.successMessage')}</p>
              <div className="flex flex-col sm:flex-row gap-3">
                {backButton('bg-neo-lime text-neo-black hover:bg-neo-lime/90')}
                <Button
                  onClick={handleProfile}
                  variant="outline"
                  className={cn(buttonClass, 'bg-neo-navy-elevated text-neo-white hover:bg-slate-600')}
                >
                  <Mail className="me-2" />
                  {t('unsubscribe.resubscribe')}
                </Button>
              </div>
            </>
          ) : status === 'manage' ? (
            <>
              <div className="inline-flex items-center justify-center w-20 h-20 bg-neo-cyan border-4 border-neo-black rounded-full mb-6 text-neo-black">
                <Mail className="w-10 h-10" />
              </div>
              <h1 className="text-2xl font-black text-neo-white mb-4">{t('unsubscribe.manageTitle')}</h1>
              <p className="text-neo-white mb-6">{t('unsubscribe.manageMessage')}</p>
              <div className="flex flex-col gap-3">
                {manageButton}
                {backButton('bg-neo-navy-elevated text-neo-white hover:bg-slate-600')}
              </div>
            </>
          ) : (
            <>
              <div className="inline-flex items-center justify-center w-20 h-20 bg-neo-red border-4 border-neo-black rounded-full mb-6">
                <XCircle className="w-10 h-10 text-neo-white" />
              </div>
              <h1 className="text-2xl font-black text-neo-white mb-4">{t('unsubscribe.errorTitle')}</h1>
              <p className="text-neo-white mb-6">{t('unsubscribe.errorMessage')}</p>
              <div className="flex flex-col gap-3">
                {manageButton}
                {backButton('bg-neo-navy-elevated text-neo-white hover:bg-slate-600')}
              </div>
            </>
          )}
        </div>

        <div className="text-center mt-8">
          <h2 className="text-xl font-black" dir="ltr">
            <span className="text-neo-lime">Lexi</span>
            <span className="text-neo-orange">Clash</span>
          </h2>
        </div>
      </m.div>
    </div>
  );
}
