'use client';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useOAuthSignIn } from '@/components/auth/hooks/useOAuthSignIn';
import { GoogleIcon } from '@/components/auth/shared/icons/BrandIcons';
import { PressSurface } from '@/components/motion/PressSurface';
import { ACCESS_CTA_SHAPE } from './accessCtaShape';

const EDU_SOURCE = 'edu_access';

/**
 * Our own Google button, not Google's in-page one: that is an iframe with its own box and
 * its own Hebrew wording, so it never lines up with the email button and cannot be reworded.
 * Taps take the redirect flow on the web (it comes back here, `?from=` included) and the SDK in the app.
 */
export function AccessRequestGoogleButton({ onTap }: { onTap: () => void }) {
  const { t } = useLanguage();
  const [error, setError] = useState<string | null>(null);
  const { signIn, loadingProvider } = useOAuthSignIn({ onError: setError, analyticsSource: EDU_SOURCE });

  const busy = loadingProvider === 'google';

  return (
    <div>
      <PressSurface
        lip={4}
        disabled={busy}
        aria-busy={busy || undefined}
        onClick={() => {
          setError(null);
          onTap();
          void signIn('google');
        }}
        className={`${ACCESS_CTA_SHAPE} bg-[#131314] text-edu-paper disabled:cursor-wait`}
      >
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-neo border-2 border-neo-black bg-edu-paper">
          {busy ? <Loader2 className="size-5 animate-spin text-neo-black motion-reduce:animate-none" /> : <GoogleIcon className="size-5" />}
        </span>
        <span className="text-balance">{t('auth.continueWithGoogle')}</span>
      </PressSurface>
      {error && (
        <p role="alert" className="mt-2 text-sm font-semibold text-neo-red">
          {error}
        </p>
      )}
    </div>
  );
}
