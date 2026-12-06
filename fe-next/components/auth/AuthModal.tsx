'use client';

import React, { useState, useEffect, useRef, useCallback, type MutableRefObject } from 'react';
import { createPortal } from 'react-dom';
import { m, AnimatePresence } from 'framer-motion';
import { X, Mail, Eye, EyeOff, Wand2, Shield, AlertCircle } from 'lucide-react';
import { Loader } from '@/components/ui/Loader';
import { Reveal } from '@/components/ui/Reveal';
import Link from 'next/link';
import { Button } from '../ui/button';
import { useLanguage } from '../../contexts/LanguageContext';
import { AuthClientLoadError, loadAuthClient } from '@/lib/auth/loadAuthClient';
import { useOAuthSignIn } from './hooks/useOAuthSignIn';
import GoogleSignInButton from './GoogleSignInButton';
import { authModalProviders, type AuthModalProviderId } from './shared/authModalProviders';
import { trackEvent } from '@/components/GoogleAnalytics';
import { isNative } from '../../utils/platform';

import { getGuestStatsSummary } from '../../utils/guestManager';
import { AuthModalTeacherHeader } from './AuthModalTeacherHeader';
import { TeacherCheckEmail } from '@/components/education/landing/TeacherCheckEmail';
import { EmailDomainHint } from './EmailDomainHint';
import { emailDomain, emailHintBlocksSubmit, looksLikeSchoolDomain, resolveEmailHint, type EmailHint } from '@/lib/auth/emailDomainHint';
import { cn } from '../../lib/utils';
import { validateEmail, validatePassword } from '../../utils/validation';
import { useCrazyGames } from '@/components/CrazyGamesSDK';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { useErrorShake } from '@/hooks/useErrorShake';
import { acquireModalOpen, releaseModalOpen } from '@/lib/native/modalOpenSignal';

/** Quick fade+slide entrance for a validation error appearing under a field. */
const ERROR_ENTER = {
  initial: { opacity: 0, y: -4 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.15 },
} as const;

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  showGuestStats?: boolean;
  initialMode?: 'signin' | 'signup';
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

type AuthMode = 'signin' | 'signup';

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, showGuestStats = false, initialMode = 'signin', onAuthSuccess, audience = 'player', signupHref }) => {
  const isTeacher = audience === 'teacher';
  const { t, language } = useLanguage();
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Modal-level `error` is only set on a failed submit (server rejection / invalid
  // credentials), never per-keystroke — so shaking on it is the canonical
  // "login rejected" feedback without firing while the user types.
  const errorShake = useErrorShake(error);
  const [success, setSuccess] = useState<string | null>(null);
  const [teacherCheckEmail, setTeacherCheckEmail] = useState<{ email: string; magic: boolean } | null>(null);
  const [teacherIntent, setTeacherIntent] = useState(false);
  const [emailHint, setEmailHint] = useState<EmailHint | null>(null);
  const [hintAck, setHintAck] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);
  const { isOnCrazyGamesPlatform, showAuthPrompt } = useCrazyGames();
  useFocusTrap(modalRef, isOpen, onClose);

  // On CrazyGames, skip the modal entirely — trigger native CG auth prompt
  useEffect(() => {
    if (isOpen && isOnCrazyGamesPlatform) {
      showAuthPrompt();
      onClose();
    }
  }, [isOpen, isOnCrazyGamesPlatform, showAuthPrompt, onClose]);

  // Email/password form state
  const [authMode, setAuthMode] = useState<AuthMode>(initialMode);
  const [usePassword, setUsePassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [otpStep, setOtpStep] = useState<'enter-email' | 'enter-code'>('enter-email');
  const [otpCode, setOtpCode] = useState('');
  const [otpCooldown, setOtpCooldown] = useState(0);

  const otpIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Clear OTP interval on unmount
  useEffect(() => {
    return () => {
      if (otpIntervalRef.current) clearInterval(otpIntervalRef.current);
    };
  }, []);

  // Raise the ref-counted html.modal-open flag while open. The shared <Dialog>
  // does this via <ModalOpenFlag>, but this modal is a hand-rolled portal and so
  // was invisible to the native banner coordinator: on native the AdMob banner is
  // a SurfaceView composited ABOVE the WebView, so the z-100 backdrop cannot cover
  // it and it sat on top of the sign-in form. Ref-counted, so stacking with a
  // Dialog is safe (see lib/native/modalOpenSignal).
  useEffect(() => {
    if (!isOpen) return;
    acquireModalOpen();
    return () => releaseModalOpen();
  }, [isOpen]);

  const guestStats: GuestStats | null = showGuestStats ? getGuestStatsSummary() : null;

  // OAuth sign-in with native SDK priority (Google/Apple native → in-app browser → redirect)
  const handleOAuthError = useCallback((msg: string) => setError(msg), []);
  const handleOAuthSuccess = useCallback(() => { onClose(); onAuthSuccess?.(); }, [onClose, onAuthSuccess]);
  const { signIn: oauthSignIn, loadingProvider: oauthLoadingProvider } = useOAuthSignIn({
    onError: handleOAuthError,
    onSuccess: handleOAuthSuccess,
  });

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setAuthMode(initialMode);
      // A returning teacher signs in with a password — land on that form, not the magic link.
      setUsePassword(isTeacher && initialMode === 'signin');
      setEmail('');
      setPassword('');
      setEmailError(null);
      setPasswordError(null);
      setError(null);
      setSuccess(null);
      setTeacherCheckEmail(null);
      setTeacherIntent(false);
      setEmailHint(null);
      setHintAck(false);
      setOtpStep('enter-email');
      setOtpCode('');
      setOtpCooldown(0);
    }
  }, [isOpen, initialMode, isTeacher]);

  // Focus trap and keyboard handling
  // Escape is handled by useFocusTrap — only handle Tab here
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Tab' && modalRef.current) {
      const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (e.shiftKey && document.activeElement === firstElement) {
        e.preventDefault();
        lastElement?.focus();
      } else if (!e.shiftKey && document.activeElement === lastElement) {
        e.preventDefault();
        firstElement?.focus();
      }
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement;
      document.addEventListener('keydown', handleKeyDown);
      setTimeout(() => {
        const firstFocusable = modalRef.current?.querySelector<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        firstFocusable?.focus();
      }, 100);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (!isOpen && previousActiveElement.current) {
        previousActiveElement.current.focus();
      }
    };
  }, [isOpen, handleKeyDown]);

  const handleSignIn = async (provider: AuthModalProviderId) => {
    setError(null);
    await oauthSignIn(provider);
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    setHintAck(false);
    if (value) {
      const result = validateEmail(value);
      setEmailError(result.isValid ? null : (result.error ? t(result.error) : null));
    } else {
      setEmailError(null);
    }
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (value) {
      const result = validatePassword(value);
      setPasswordError(result.isValid ? null : (result.error ? t(result.error) : null));
    } else {
      setPasswordError(null);
    }
  };

  const submitFailureMessage = (err: unknown): string =>
    err instanceof AuthClientLoadError
      ? t('errors.signInFailedRetry')
      : (err as Error).message || t('common.errorOccurred');

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
      setEmailError(emailValidation.error ? t(emailValidation.error) : 'Invalid email');
      return;
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      setPasswordError(passwordValidation.error ? t(passwordValidation.error) : 'Invalid password');
      return;
    }

    setIsLoading('email');
    setError(null);
    setEmailError(null);
    setPasswordError(null);

    try {
      if (authMode === 'signup') {
        const hint = await resolveEmailHint(email, emailHint);
        if (hint !== emailHint) setEmailHint(hint);
        if (emailHintBlocksSubmit(hint, hintAck)) {
          setIsLoading(null);
          return;
        }
      }
      const intendedRole = isTeacher || teacherIntent ? 'teacher' as const : undefined;
      const { signUpWithEmail, signInWithEmail } = await loadAuthClient();
      const result = authMode === 'signup'
        ? (intendedRole
            ? await signUpWithEmail(email, password, { intendedRole })
            : await signUpWithEmail(email, password))
        : await signInWithEmail(email, password);

      if (result.error) {
        if (result.error.message.includes('already registered') || result.error.message.includes('already exists')) {
          setError(t('auth.inlineSignup.emailInUse'));
          setAuthMode('signin');
        } else if (result.error.message.includes('Invalid login')) {
          setError(t('auth.invalidCredentials'));
        } else {
          setError(result.error.message);
        }
        setIsLoading(null);
        return;
      }

      const data = result.data as { session?: unknown; user?: { identities?: unknown[] } } | undefined;

      // supabase-js does NOT error on a duplicate signup while email confirmation
      // is on — it returns a success-shaped response with an obfuscated user and
      // an EMPTY identities array (deliberate, so signup can't be used to probe
      // which emails exist). Without this branch the `already registered` check
      // above is dead for that config and we tell a returning user to check an
      // inbox that never receives anything.
      if (authMode === 'signup' && Array.isArray(data?.user?.identities) && data.user.identities.length === 0) {
        setError(t('auth.inlineSignup.emailInUse'));
        setAuthMode('signin');
        setIsLoading(null);
        return;
      }

      // A session means the user is signed in RIGHT NOW: always true for a
      // successful password sign-in, and also true for signup when the Supabase
      // project has email confirmation off. Nothing else in the app closes this
      // modal on that transition — OAuth closes via its own onSuccess and OTP
      // calls onClose directly — so closing here is what ends the flow. Before
      // this, sign-in success matched no branch at all: isLoading stayed 'email'
      // and the button span forever behind a modal that never went away.
      if (data?.session) {
        if (authMode === 'signup') trackEvent('funnel_sign_up', { method: 'password' });
        setIsLoading(null);
        onClose();
        onAuthSuccess?.();
        return;
      }

      if (authMode === 'signup') {
        trackEvent('funnel_sign_up', { method: 'password' });
        setTeacherCheckEmail({ email, magic: false });
        setIsLoading(null);
        return;
      }

      // Sign-in that returned neither a session nor an error. Shouldn't happen,
      // but surface it rather than leaving the spinner running with no outcome.
      setError(t('auth.invalidCredentials'));
      setIsLoading(null);
    } catch (err) {
      setError(submitFailureMessage(err));
      setIsLoading(null);
    }
  };

  const handleMagicLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
      setEmailError(emailValidation.error ? t(emailValidation.error) : 'Invalid email');
      return;
    }

    setIsLoading('magiclink');
    setError(null);
    setEmailError(null);

    try {
      const { signInWithMagicLink } = await loadAuthClient();
      const result = await signInWithMagicLink(email);

      if (result.error) {
        setError(result.error.message);
      } else {
        trackEvent('funnel_sign_up', { method: 'magic_link' });
        setTeacherCheckEmail({ email, magic: true });
      }
      setIsLoading(null);
    } catch (err) {
      setError(submitFailureMessage(err));
      setIsLoading(null);
    }
  };

  const handleOtpSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
      setEmailError(emailValidation.error ? t(emailValidation.error) : 'Invalid email');
      return;
    }

    setIsLoading('otp');
    setError(null);
    setEmailError(null);

    try {
      const { sendOtpCode } = await loadAuthClient();
      const result = await sendOtpCode(email);
      if (result.error) {
        setError(result.error.message);
      } else {
        setOtpStep('enter-code');
        // Start 60s cooldown (Supabase rate limit)
        setOtpCooldown(60);
        if (otpIntervalRef.current) clearInterval(otpIntervalRef.current);
        otpIntervalRef.current = setInterval(() => {
          setOtpCooldown((prev) => {
            if (prev <= 1) { if (otpIntervalRef.current) { clearInterval(otpIntervalRef.current); otpIntervalRef.current = null; } return 0; }
            return prev - 1;
          });
        }, 1000);
      }
      setIsLoading(null);
    } catch (err) {
      setError(submitFailureMessage(err));
      setIsLoading(null);
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) return;

    setIsLoading('otp-verify');
    setError(null);

    try {
      const { verifyOtpCode } = await loadAuthClient();
      const result = await verifyOtpCode(email, otpCode);
      if (result.error) {
        setError(result.error.message);
      } else {
        onClose();
        onAuthSuccess?.();
      }
      setIsLoading(null);
    } catch (err) {
      setError(submitFailureMessage(err));
      setIsLoading(null);
    }
  };

  const isAnyLoading = isLoading !== null || oauthLoadingProvider !== null;
  // Use OTP on native — magic links open Safari and never return to the app.
  // Re-check on mount in case Capacitor bridge initializes after first render.
  const [showOtpFlow, setShowOtpFlow] = useState(isNative);
  useEffect(() => {
    if (!showOtpFlow && isNative()) setShowOtpFlow(true);
  }, [showOtpFlow]);

  const providers = authModalProviders({ native: isNative(), teacher: isTeacher });
  // On web with a Google web client, use Google's in-page token button
  // (signInWithIdToken) so the consent screen shows OUR domain, not <ref>.supabase.co.
  const useGsiGoogleButton = !isNative() && !!process.env.NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID;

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

          {/* Success Message */}
          <AnimatePresence>
            {success && (
              <m.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="mb-4 p-4 rounded-neo border-3 border-emerald-400 bg-emerald-500/10 text-center shadow-hard-sm"
              >
                <Mail className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                <p className="text-sm font-bold text-emerald-300">{success}</p>
              </m.div>
            )}
          </AnimatePresence>

          {teacherCheckEmail && (
            <TeacherCheckEmail
              email={teacherCheckEmail.email}
              onResend={teacherCheckEmail.magic ? async (address) => (await loadAuthClient()).signInWithMagicLink(address) : undefined}
              onChangeEmail={() => setTeacherCheckEmail(null)}
            />
          )}

          {!success && !teacherCheckEmail && (
            <>
              {/* OAuth Buttons */}
              {isOnCrazyGamesPlatform ? (
                <div className="space-y-3">
                  <Button
                    onClick={() => showAuthPrompt()}
                    disabled={isAnyLoading}
                    className="w-full h-12 text-base font-bold rounded-neo border-3 border-neo-black bg-neo-lime text-neo-black hover:bg-neo-lime-light shadow-hard transition"
                    asChild={false}
                  >
                    {isLoading === 'crazygames' ? (
                      <Loader size="sm" />
                    ) : (
                      <span>{t('auth.loginCrazyGames')}</span>
                    )}
                  </Button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {providers.map((provider) => (
                    <Reveal key={provider.id}>
                      {provider.id === 'google' && useGsiGoogleButton ? (
                        <GoogleSignInButton />
                      ) : (
                      <Button
                        onClick={() => handleSignIn(provider.id)}
                        disabled={isAnyLoading}
                        className={cn(
                          'w-full h-12 text-base font-bold rounded-neo transition flex items-center justify-center gap-2',
                          provider.className
                        )}
                        asChild={false}
                      >
                        {(isLoading === provider.id || oauthLoadingProvider === provider.id) ? (
                          <Loader size="sm" />
                        ) : (
                          <>
                            <provider.icon className="w-5 h-5" />
                            <span>{t('auth.signInWith', { provider: provider.label })}</span>
                          </>
                        )}
                      </Button>
                      )}
                    </Reveal>
                  ))}
                </div>
              )}

              {/* Divider + Email Section — always visible (no toggle) */}
              {!isOnCrazyGamesPlatform && (
                <div className="mt-5">
                  {/* Divider */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex-1 h-px bg-slate-600" />
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                      {t('auth.magicLink.divider')}
                    </span>
                    <div className="flex-1 h-px bg-slate-600" />
                  </div>

                  {!usePassword ? (
                    showOtpFlow ? (
                      /* OTP Code Form (native — no browser redirect) */
                      otpStep === 'enter-email' ? (
                        <form onSubmit={handleOtpSend} className="space-y-3">
                          <div>
                            <label htmlFor="otp-email-input" className="sr-only">{t('auth.inlineSignup.emailPlaceholder')}</label>
                            <input
                              id="otp-email-input"
                              type="email"
                              autoComplete="email"
                              value={email}
                              onChange={(e) => handleEmailChange(e.target.value)}
                              placeholder={t('auth.inlineSignup.emailPlaceholder')}
                              aria-invalid={emailError ? true : undefined}
                              aria-describedby={emailError ? 'otp-email-error' : undefined}
                              className={cn(
                                'w-full px-4 py-3 rounded-neo border-2 bg-neo-navy-light text-white placeholder-gray-500',
                                'focus:outline-hidden focus-visible:ring-2 focus-visible:ring-neo-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-neo-navy transition-colors',
                                emailError ? 'border-red-500' : 'border-slate-600 focus:border-neo-cyan'
                              )}
                              disabled={isAnyLoading}
                              spellCheck={false}
                            />
                            {emailError && (
                              <m.p id="otp-email-error" role="alert" className="mt-1 text-xs text-red-400" {...ERROR_ENTER}>{emailError}</m.p>
                            )}
                          </div>
                          <Button
                            type="submit"
                            disabled={isAnyLoading || !email || !!emailError}
                            className="w-full h-12 text-base font-bold rounded-neo border-3 border-neo-black bg-neo-cyan text-neo-black hover:bg-neo-cyan/90 shadow-hard hover:shadow-hard-lg hover:-translate-y-0.5 active:translate-y-0 active:shadow-hard-pressed transition flex items-center justify-center gap-2"
                            asChild={false}
                          >
                            {isLoading === 'otp' ? (
                              <Loader size="sm" />
                            ) : (
                              <>
                                <Mail className="w-4 h-4" />
                                <span>{t('auth.otp.sendCode')}</span>
                              </>
                            )}
                          </Button>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-gray-400 flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {t('auth.otp.noPassword')}
                            </span>
                            <button
                              type="button"
                              onClick={() => setUsePassword(true)}
                              className="text-xs text-gray-400 hover:text-gray-300 transition-colors"
                            >
                              {t('auth.magicLink.usePassword')}
                            </button>
                          </div>
                        </form>
                      ) : (
                        <form onSubmit={handleOtpVerify} className="space-y-3">
                          <p className="text-sm text-gray-300 mb-2">
                            {t('auth.otp.codeSentTo')} <span className="font-bold text-white">{email}</span>
                          </p>
                          <div>
                            <label htmlFor="otp-code-input" className="sr-only">{t('auth.otp.codeSentTo')}</label>
                            <input
                              id="otp-code-input"
                              type="text"
                              inputMode="numeric"
                              autoComplete="one-time-code"
                              maxLength={6}
                              value={otpCode}
                              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                              placeholder="000000"
                              className="w-full px-4 py-3 rounded-neo border-2 bg-neo-navy-light text-white placeholder-gray-500 text-center text-2xl tracking-[0.5em] font-mono focus:outline-hidden focus-visible:ring-2 focus-visible:ring-neo-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-neo-navy transition-colors border-slate-600 focus:border-neo-cyan"
                              disabled={isAnyLoading}
                            />
                          </div>
                          <Button
                            type="submit"
                            disabled={isAnyLoading || otpCode.length !== 6}
                            className="w-full h-12 text-base font-bold rounded-neo border-3 border-neo-black bg-neo-cyan text-neo-black hover:bg-neo-cyan/90 shadow-hard hover:shadow-hard-lg hover:-translate-y-0.5 active:translate-y-0 active:shadow-hard-pressed transition"
                            asChild={false}
                          >
                            {isLoading === 'otp-verify' ? (
                              <Loader size="sm" />
                            ) : (
                              t('auth.otp.verify')
                            )}
                          </Button>
                          <div className="flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => { setOtpStep('enter-email'); setOtpCode(''); setError(null); }}
                              className="text-xs text-gray-400 hover:text-gray-300 transition-colors"
                            >
                              {t('auth.otp.changeEmail')}
                            </button>
                            <button
                              type="button"
                              onClick={handleOtpSend as unknown as React.MouseEventHandler}
                              disabled={otpCooldown > 0}
                              className="text-xs text-gray-400 hover:text-gray-300 transition-colors disabled:opacity-40"
                            >
                              {otpCooldown > 0 ? `${t('auth.otp.resend')} (${otpCooldown}s)` : t('auth.otp.resend')}
                            </button>
                          </div>
                        </form>
                      )
                    ) : (
                    /* Magic Link Form (web — no password needed) */
                    <form onSubmit={handleMagicLinkSubmit} className="space-y-3">
                      <div>
                        <label htmlFor="magic-email-input" className="sr-only">{t('auth.inlineSignup.emailPlaceholder')}</label>
                        <input
                          id="magic-email-input"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => handleEmailChange(e.target.value)}
                          placeholder={t('auth.inlineSignup.emailPlaceholder')}
                          aria-invalid={emailError ? true : undefined}
                          aria-describedby={emailError ? 'magic-email-error' : undefined}
                          className={cn(
                            'w-full px-4 py-3 rounded-neo border-2 bg-neo-navy-light text-white placeholder-gray-500',
                            'focus:outline-hidden focus-visible:ring-2 focus-visible:ring-neo-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-neo-navy transition-colors',
                            emailError ? 'border-red-500' : 'border-slate-600 focus:border-neo-cyan'
                          )}
                          disabled={isAnyLoading}
                          spellCheck={false}
                        />
                        {emailError && (
                          <m.p id="magic-email-error" role="alert" className="mt-1 text-xs text-red-400" {...ERROR_ENTER}>{emailError}</m.p>
                        )}
                      </div>

                      <Button
                        type="submit"
                        disabled={isAnyLoading || !email || !!emailError}
                        className="w-full h-12 text-base font-bold rounded-neo border-3 border-neo-black bg-neo-cyan text-neo-black hover:bg-neo-cyan/90 shadow-hard hover:shadow-hard-lg hover:-translate-y-0.5 active:translate-y-0 active:shadow-hard-pressed transition flex items-center justify-center gap-2"
                        asChild={false}
                      >
                        {isLoading === 'magiclink' ? (
                          <Loader size="sm" />
                        ) : (
                          <>
                            <Wand2 className="w-4 h-4" />
                            <span>{t('auth.magicLink.sendLink')}</span>
                          </>
                        )}
                      </Button>

                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-gray-400 flex items-center gap-1">
                          <Wand2 className="w-3 h-3" />
                          {t('auth.magicLink.noPassword')}
                        </span>
                        <button
                          type="button"
                          onClick={() => setUsePassword(true)}
                          className="text-xs text-gray-400 hover:text-gray-300 transition-colors"
                        >
                          {t('auth.magicLink.usePassword')}
                        </button>
                      </div>
                    </form>
                    )
                  ) : (
                    /* Password Form */
                    <form onSubmit={handleEmailSubmit} className="space-y-3">
                      <div>
                        <label htmlFor="pwd-email-input" className="sr-only">{t('auth.inlineSignup.emailPlaceholder')}</label>
                        <input
                          id="pwd-email-input"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => handleEmailChange(e.target.value)}
                          placeholder={t('auth.inlineSignup.emailPlaceholder')}
                          aria-invalid={emailError ? true : undefined}
                          aria-describedby={emailError ? 'pwd-email-error' : undefined}
                          className={cn(
                            'w-full px-4 py-3 rounded-neo border-2 bg-neo-navy-light text-white placeholder-gray-500',
                            'focus:outline-hidden focus-visible:ring-2 focus-visible:ring-neo-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-neo-navy transition-colors',
                            emailError ? 'border-red-500' : 'border-slate-600 focus:border-neo-cyan'
                          )}
                          disabled={isAnyLoading}
                          spellCheck={false}
                        />
                        {emailError && (
                          <m.p id="pwd-email-error" role="alert" className="mt-1 text-xs text-red-400" {...ERROR_ENTER}>{emailError}</m.p>
                        )}
                        {authMode === 'signup' && (
                          <EmailDomainHint
                            hint={emailHint}
                            onApply={(next) => { setEmail(next); setHintAck(false); setEmailHint(null); }}
                            onAcknowledge={() => setHintAck(true)}
                            showTeacherToggle={!isTeacher && looksLikeSchoolDomain(emailDomain(email) ?? '')}
                            teacherIntent={teacherIntent}
                            onTeacherIntent={setTeacherIntent}
                          />
                        )}
                      </div>

                      <div>
                        <label htmlFor="pwd-password-input" className="sr-only">{t('auth.inlineSignup.passwordPlaceholder')}</label>
                        <div className="relative">
                          <input
                            id="pwd-password-input"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                            value={password}
                            onChange={(e) => handlePasswordChange(e.target.value)}
                            placeholder={t('auth.inlineSignup.passwordPlaceholder')}
                            aria-invalid={passwordError ? true : undefined}
                            aria-describedby={passwordError ? 'pwd-password-error' : undefined}
                            className={cn(
                              'w-full px-4 py-3 pe-12 rounded-neo border-2 bg-neo-navy-light text-white placeholder-gray-500',
                              'focus:outline-hidden focus-visible:ring-2 focus-visible:ring-neo-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-neo-navy transition-colors',
                              passwordError ? 'border-red-500' : 'border-slate-600 focus:border-neo-cyan'
                            )}
                            disabled={isAnyLoading}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? (t('auth.hidePassword')) : (t('auth.showPassword'))}
                            className="absolute inset-e-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-200 transition-colors rounded focus:outline-hidden focus-visible:ring-2 focus-visible:ring-neo-cyan"
                          >
                            {showPassword ? <EyeOff className="w-5 h-5" aria-hidden="true" /> : <Eye className="w-5 h-5" aria-hidden="true" />}
                          </button>
                        </div>
                        {passwordError && (
                          <m.p id="pwd-password-error" role="alert" className="mt-1 text-xs text-red-400" {...ERROR_ENTER}>{passwordError}</m.p>
                        )}
                      </div>

                      <Button
                        type="submit"
                        disabled={isAnyLoading || !email || !password || !!emailError || !!passwordError}
                        className="w-full h-12 text-base font-bold rounded-neo border-3 border-neo-black bg-neo-cyan text-neo-black hover:bg-neo-cyan/90 shadow-hard hover:shadow-hard-lg hover:-translate-y-0.5 active:translate-y-0 active:shadow-hard-pressed transition"
                        asChild={false}
                      >
                        {isLoading === 'email' ? (
                          <Loader size="sm" />
                        ) : (
                          authMode === 'signup'
                            ? (t('auth.inlineSignup.signUpButton'))
                            : (t('auth.signIn'))
                        )}
                      </Button>

                      <div className="flex items-center justify-between">
                        {authMode !== 'signup' && signupHref ? (
                          <a
                            href={signupHref}
                            data-testid="auth-modal-signup-href"
                            className="text-xs text-gray-400 hover:text-gray-300 transition-colors"
                          >
                            {t('auth.noAccount')}
                          </a>
                        ) : (
                        <button
                          type="button"
                          onClick={() => setAuthMode(authMode === 'signup' ? 'signin' : 'signup')}
                          className="text-xs text-gray-400 hover:text-gray-300 transition-colors"
                        >
                          {authMode === 'signup'
                            ? (t('auth.alreadyHaveAccount'))
                            : (t('auth.noAccount'))}
                        </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setUsePassword(false)}
                          className="text-xs text-gray-400 hover:text-gray-300 transition-colors"
                        >
                          {t('auth.magicLink.useMagicLink')}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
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
