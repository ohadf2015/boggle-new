'use client';

/**
 * "LexiClash for classrooms" bottom sheet for visitors who opened a game link
 * from Google Classroom and landed on the game side. Opens once per visit after
 * a short delay, never over a game, the cookie bar, a lobby or another modal, and
 * never for signed-in teachers. Kid-safe: it asks nothing and links only to the
 * app's own classroom entry.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { isOverlayQuietZoneActive, useOverlayQuietZone } from '@/lib/overlayQuietZone';
import { acquireModalOpen, MODAL_OPEN_CLASS, releaseModalOpen } from '@/lib/native/modalOpenSignal';
import { markPromoShown } from '@/lib/landing/promoOverlaySession';
import {
  PROMO_MAX_SHOWS,
  browserStores,
  readPromoHistory,
  recordPromoConverted,
  recordPromoShown,
  shouldOpenClassroomPromo,
} from '@/lib/education/classroomArrival';
import {
  trackClassroomPromoDismissed,
  trackClassroomPromoShown,
  trackClassroomPromoTapped,
  type ClassroomPromoDismissVia,
} from '@/lib/education/classroomPromoTelemetry';

export const CLASSROOM_PROMO_DELAY_MS = 2500;
const RETRY_MS = 3000;
/** Set on <html> by CookieConsent while its bar is on screen. */
const COOKIE_BAR_CLASS = 'has-cookie-consent';

export default function ClassroomArrivalSheet() {
  const { t, language } = useLanguage();
  const { isTeacher } = useAuth();
  const pathname = usePathname();
  const quietZone = useOverlayQuietZone();
  const [open, setOpen] = useState(false);
  const primaryRef = useRef<HTMLAnchorElement>(null);
  const teacherRef = useRef(isTeacher);
  teacherRef.current = isTeacher;
  const pathRef = useRef(pathname);
  pathRef.current = pathname;

  const gate = useCallback(() => {
    const { session, local } = browserStores();
    return shouldOpenClassroomPromo({
      arrived: true,
      pathname: pathRef.current,
      isTeacher: teacherRef.current,
      quietZone: isOverlayQuietZoneActive(),
      modalOpen: document.documentElement.classList.contains(MODAL_OPEN_CLASS),
      cookieBarOpen: document.documentElement.classList.contains(COOKIE_BAR_CLASS),
      ...readPromoHistory(session, local),
    });
  }, []);

  useEffect(() => {
    if (open || quietZone) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const attempt = () => {
      const { session, local } = browserStores();
      const history = readPromoHistory(session, local);
      if (history.shownThisSession || history.converted || teacherRef.current) return;
      if (history.totalShows >= PROMO_MAX_SHOWS) return;
      if (!gate()) {
        timer = setTimeout(attempt, RETRY_MS);
        return;
      }
      const count = recordPromoShown(session, local);
      markPromoShown();
      setOpen(true);
      trackClassroomPromoShown(pathRef.current ?? '', count);
    };
    timer = setTimeout(attempt, CLASSROOM_PROMO_DELAY_MS);
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [open, quietZone, gate]);

  // While open, other prompts (consent sheet, install promos) see a modal owning the screen.
  useEffect(() => {
    if (!open) return;
    acquireModalOpen();
    primaryRef.current?.focus();
    return () => releaseModalOpen();
  }, [open]);

  const dismiss = useCallback((via: ClassroomPromoDismissVia) => {
    setOpen(false);
    trackClassroomPromoDismissed(pathRef.current ?? '', via);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss('escape');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, dismiss]);

  // A teacher who signs in while it is open has their answer already.
  useEffect(() => {
    if (open && isTeacher) setOpen(false);
  }, [open, isTeacher]);

  if (!open || typeof document === 'undefined') return null;

  const onTap = () => {
    recordPromoConverted(browserStores().local);
    trackClassroomPromoTapped(pathRef.current ?? '');
    setOpen(false);
  };

  return createPortal(
    <div className="fixed inset-0 z-[190] flex items-end justify-center" data-testid="classroom-arrival-sheet">
      <button
        type="button"
        aria-label={t('classroomPromo.keepPlaying')}
        tabIndex={-1}
        className="absolute inset-0 bg-neo-navy/70"
        onClick={() => dismiss('backdrop')}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('classroomPromo.dialogLabel')}
        className="relative w-full max-w-md rounded-t-2xl border-t-3 border-neo-cyan bg-neo-navy-light px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 text-neo-cream"
      >
        <div aria-hidden="true" className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-neo-cream/40" />
        <div className="flex items-center gap-3">
          <Image src="/mascot/hello-nobg.webp" alt="" width={80} height={80} className="h-20 w-20 shrink-0 object-contain" />
          <div className="min-w-0">
            <span className="inline-block rounded-neo border-2 border-neo-black bg-neo-yellow px-2 py-0.5 font-neo-display text-xs font-bold uppercase text-neo-black">
              {t('classroomPromo.from')}
            </span>
            <h2 className="mt-1.5 font-neo-display text-2xl font-bold leading-tight">{t('classroomPromo.title')}</h2>
          </div>
        </div>
        <ul className="my-3 space-y-1 text-base">
          {(['b1', 'b2', 'b3'] as const).map((k) => (
            <li key={k} className="flex gap-2">
              <span aria-hidden="true" className="font-bold text-neo-lime">✓</span>
              <span>{t(`classroomPromo.${k}`)}</span>
            </li>
          ))}
        </ul>
        <Link
          ref={primaryRef}
          href={`/${language}/classroom`}
          onClick={onTap}
          data-testid="classroom-arrival-cta"
          className="block rounded-neo border-3 border-neo-black bg-neo-cyan px-4 py-3 text-center font-neo-display text-lg font-bold text-neo-black shadow-hard focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cream"
        >
          {t('classroomPromo.cta')}
        </Link>
        <button
          type="button"
          onClick={() => dismiss('keep_playing')}
          data-testid="classroom-arrival-dismiss"
          className="mt-2.5 block w-full rounded-neo border-2 border-neo-cream/50 px-4 py-2.5 font-neo-display text-base font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan"
        >
          {t('classroomPromo.keepPlaying')}
        </button>
        <p className="mt-2.5 text-center text-sm text-neo-cream/80">{t('classroomPromo.footer')}</p>
      </div>
    </div>,
    document.body,
  );
}
