'use client';

import { Link2, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { trackPrincipalShareClicked, type PrincipalShareSurface } from '@/lib/education/proFunnelTelemetry';
import {
  buildMailto,
  buildShareLink,
  CANONICAL_ORIGIN,
  getPrincipalShareCopy,
} from '@/lib/education/principalShare';

/**
 * "Send this to your principal": copy the link, or open an email draft in the teacher's own
 * mail app (nothing is sent from our side). The link is the principal page where the locale
 * has one, else the localized for-schools page.
 */
export function SendToPrincipal({
  locale,
  surface,
  requesterName,
  className,
}: {
  locale: string;
  surface: PrincipalShareSurface;
  requesterName?: string;
  className?: string;
}) {
  const copy = getPrincipalShareCopy(locale);
  // Always the canonical host: the principal opens a real URL, and SSR and client render the same href.
  const link = () => buildShareLink({ origin: CANONICAL_ORIGIN, locale, surface, name: requesterName });
  const body = () => copy.body.replace('{link}', link());
  const dir = locale === 'he' ? 'rtl' : 'ltr';

  const onCopy = async () => {
    trackPrincipalShareClicked({ surface, method: 'copy', locale });
    try {
      await navigator.clipboard.writeText(link());
      toast.success(copy.copied);
    } catch {
      toast.error(copy.copyFailed);
    }
  };

  const BTN =
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-neo border-3 border-neo-black bg-neo-cream px-4 text-sm font-black text-neo-black shadow-hard-sm transition-transform hover:-translate-y-0.5 motion-reduce:transition-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-neo-white edu-sky:focus-visible:outline-edu-line';

  return (
    <div
      dir={dir}
      data-testid="send-to-principal"
      className={
        className ??
        'flex flex-col gap-3 rounded-neo-lg border-3 border-neo-black bg-neo-yellow p-4 text-neo-black shadow-hard sm:flex-row sm:items-center sm:justify-between'
      }
    >
      <div className="min-w-0">
        <p className="font-neo-display text-lg font-black leading-tight">{copy.title}</p>
        <p className="mt-1 text-sm font-bold text-neo-black/80">{copy.lead}</p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <button type="button" data-testid="send-to-principal-copy" onClick={() => { void onCopy(); }} className={BTN}>
          <Link2 className="size-4" aria-hidden /> {copy.copy}
        </button>
        <a
          data-testid="send-to-principal-email"
          href={buildMailto(copy.subject, body())}
          onClick={() => trackPrincipalShareClicked({ surface, method: 'email', locale })}
          className={BTN}
        >
          <Mail className="size-4" aria-hidden /> {copy.email}
        </a>
      </div>
    </div>
  );
}
