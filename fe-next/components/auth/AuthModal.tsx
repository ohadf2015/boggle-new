'use client';

import React from 'react';
import { createPortal } from 'react-dom';
import { m, AnimatePresence } from 'framer-motion';
import { X, Shield, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { loadAuthClient } from '@/lib/auth/loadAuthClient';
import { getGuestStatsSummary } from '../../utils/guestManager';
import { AuthModalTeacherHeader } from './AuthModalTeacherHeader';
import { TeacherCheckEmail } from '@/components/education/landing/TeacherCheckEmail';
import { useAuthModalState } from './hooks/useAuthModalState';
import { AuthModalProviderButtons } from './AuthModalProviderButtons';
import { AuthCodeEntry, AuthModalEmailSection } from './AuthModalEmailSection';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  showGuestStats?: boolean;
  initialMode?: 'signin' | 'signup';
  /** Shown above the form, e.g. why the last sign-in link failed. */
  notice?: string;
  preferCode?: boolean;
  initialEmail?: string;
  /** Put back the email typed last time this visit. */
  keepEmail?: boolean;
  /**
   * Fired whenever this modal establishes a session itself — OAuth, password
   * sign-in/sign-up with email confirmation off, or OTP verify. NOT fired for
   * magic-link / email-confirmation-link sends, which hand off to a redirect
   * instead (the caller resumes there, e.g. via a localStorage flag it reads
   * once the user lands back on the page already authenticated).
   * Called alongside onClose, not instead of it — callers that don't need it
   * can omit it and get the old close-only behavior.
   */
  onAuthSuccess?: () => void;
  /** 'teacher' when opened from education: teacher copy, a one-tap sign-in switch, no guest exit. */
  audience?: 'player' | 'teacher';
  /**
   * When set, "I'm new" / "create an account" goes here instead of the in-modal
   * signup form — used so Teacher Pro can reuse /education/access?from=.
   */
  signupHref?: string;
}

interface GuestStats {
  gamesPlayed: number;
  totalScore: number;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, showGuestStats = false, initialMode = 'signin', onAuthSuccess, audience = 'player', signupHref, notice, preferCode, initialEmail, keepEmail }) => {
  const isTeacher = audience === 'teacher';
  const state = useAuthModalState({ isOpen, onClose, initialMode, onAuthSuccess, isTeacher, preferCode, initialEmail, keepEmail });
  const {
    t, language, modalRef, isOnCrazyGamesPlatform, error, errorShake,
    teacherCheckEmail, setTeacherCheckEmail, authMode, setAuthMode, setUsePassword, setError, setOtpCode,
  } = state;

  const guestStats: GuestStats | null = showGuestStats ? getGuestStatsSummary() : null;

  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  // Backdrop + panel use CSS entrance animations (tailwindcss-animate), NOT
  // framer-motion. JS-driven entrance animations can leave the panel pinned at
  // its invisible `initial` state when the main thread is starved (e.g. parsing
  // the large Hebrew translation bundle), which rendered the modal as just the
  // dark backdrop. CSS animations run off the main thread and always settle to
  // the visible resting state, so the panel can never get stuck invisible.
  return createPortal(
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in-0 duration-200"
        onClick={onClose}
      >
        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-neo border-3 border-neo-black bg-neo-navy p-6 shadow-hard-lg animate-in fade-in-0 zoom-in-95 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-5">
            {isTeacher ? (
              <AuthModalTeacherHeader
                mode={authMode}
                signupHref={signupHref}
                onModeChange={(next) => {
                  setAuthMode(next);
                  setUsePassword(next === 'signin');
                  setError(null);
                }}
              />
            ) : (
            <div>
              <h2
                id="auth-modal-title"
                className="text-2xl font-black text-white font-neo-display"
              >
                {authMode === 'signup' ? (t('auth.signUp')) : (t('auth.signIn'))}
              </h2>
              <p className="text-sm text-gray-300 mt-0.5">
                {t('auth.upgradePrompt')}
              </p>
            </div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-neo border-2 border-slate-600 hover:border-white hover:bg-white/10 transition text-gray-300 hover:text-white"
              aria-label={t('common.close')}
            >
              <X size={16} />
            </button>
          </div>

          {notice && (
            <p role="status" className="mb-4 rounded-neo border-2 border-neo-cyan bg-neo-cyan/10 p-3 text-sm font-bold text-white">
              {notice}
            </p>
          )}

          {/* Guest Stats Preview */}
          {showGuestStats && guestStats && guestStats.gamesPlayed > 0 && (
            <div className="mb-5 p-3 rounded-neo border-2 border-neo-cyan/30 bg-neo-cyan/5">
              <p className="text-xs font-bold text-neo-cyan mb-2">
                {t('auth.guestStatsTitle')}
              </p>
              <div className="flex gap-3 text-sm">
                <div className="flex-1 text-center p-2 rounded-lg bg-neo-navy-light/50">
                  <div className="font-black text-lg text-neo-cyan">
                    {guestStats.gamesPlayed}
                  </div>
                  <div className="text-[10px] text-gray-300 uppercase tracking-wide">
                    {t('profile.totalGames')}
                  </div>
                </div>
                <div className="flex-1 text-center p-2 rounded-lg bg-neo-navy-light/50">
                  <div className="font-black text-lg text-neo-pink">
                    {guestStats.totalScore}
                  </div>
                  <div className="text-[10px] text-gray-300 uppercase tracking-wide">
                    {t('profile.totalScore')}
                  </div>
                </div>
              </div>
            </div>
          )}

          {teacherCheckEmail && (
            <TeacherCheckEmail
              email={teacherCheckEmail.email}
              onResend={teacherCheckEmail.magic ? async (address) => (await loadAuthClient()).signInWithMagicLink(address) : undefined}
              onChangeEmail={() => { setTeacherCheckEmail(null); setOtpCode(''); setError(null); }}
              isTeacher={isTeacher}
              codeEntry={<AuthCodeEntry state={state} label={t('auth.otp.orCode')} />}
            />
          )}

          {!teacherCheckEmail && (
            <>
              <AuthModalProviderButtons state={state} isTeacher={isTeacher} />

              {!isOnCrazyGamesPlatform && (
                <AuthModalEmailSection state={state} isTeacher={isTeacher} signupHref={signupHref} />
              )}

              {/* Error Message */}
              <AnimatePresence>
                {error && (
                  <m.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="mt-4 p-3 rounded-neo border-2 border-red-500/50 bg-red-500/10 text-sm text-red-300"
                    role="alert"
                  >
                    <m.span className="flex items-center gap-2" animate={errorShake}>
                      <AlertCircle className="w-4 h-4 shrink-0" />{error}
                    </m.span>
                  </m.div>
                )}
              </AnimatePresence>
            </>
          )}

          {/* Continue as Guest */}
          {isTeacher ? null : (
          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={onClose}
              className="text-sm text-gray-400 hover:text-gray-300 transition-colors"
            >
              {t('auth.continueAsGuest')}
            </button>
          </div>
          )}

          {/* Trust Signal + Terms */}
          <div className="mt-4 flex flex-col items-center gap-2">
            <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
              <Shield className="w-3 h-3 text-emerald-500" />
              <span>{t('auth.trustBadge')}</span>
            </div>
            <p className="text-[10px] text-gray-400 text-center">
              {t('auth.termsPrefix')}{' '}
              <Link
                href={`/${language}/legal/terms`}
                className="underline hover:text-gray-300 transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                {t('auth.termsLink')}
              </Link>
              {' '}{t('auth.andText')}{' '}
              <Link
                href={`/${language}/legal/privacy`}
                className="underline hover:text-gray-300 transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                {t('auth.privacyLink')}
              </Link>
            </p>
          </div>
        </div>
      </div>,
    document.body
  );
};

export default AuthModal;
