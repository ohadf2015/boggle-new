'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLanguage } from '../../../contexts/LanguageContext';
import { AuthClientLoadError, loadAuthClient } from '@/lib/auth/loadAuthClient';
import { useOAuthSignIn } from './useOAuthSignIn';
import type { AuthModalProviderId } from '../shared/authModalProviders';
import { trackEvent } from '@/components/GoogleAnalytics';
import { isNative } from '../../../utils/platform';
import { emailHintBlocksSubmit, resolveEmailHint, type EmailHint } from '@/lib/auth/emailDomainHint';
import { validateEmail, validatePassword } from '../../../utils/validation';
import { signupErrorKey } from '@/lib/auth/signupErrorKey';
import { useCrazyGames } from '@/components/CrazyGamesSDK';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { useErrorShake } from '@/hooks/useErrorShake';
import { acquireModalOpen, releaseModalOpen } from '@/lib/native/modalOpenSignal';

export type AuthMode = 'signin' | 'signup';

interface UseAuthModalStateArgs {
  isOpen: boolean;
  onClose: () => void;
  initialMode: AuthMode;
  onAuthSuccess?: () => void;
  isTeacher: boolean;
  /** Open on the 6-digit code step, e.g. after a sign-in link was already spent. */
  preferCode?: boolean;
  initialEmail?: string;
  /** Put back the email typed last time: for a box the game can close under the player. */
  keepEmail?: boolean;
}

/** In memory only, so it ends with the visit and never reaches storage. */
let typedEmail = '';

export function useAuthModalState({ isOpen, onClose, initialMode, onAuthSuccess, isTeacher, preferCode = false, initialEmail = '', keepEmail = false }: UseAuthModalStateArgs) {
  const { t, language } = useLanguage();
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Modal-level `error` is only set on a failed submit (server rejection / invalid
  // credentials), never per-keystroke — so shaking on it is the canonical
  // "login rejected" feedback without firing while the user types.
  const errorShake = useErrorShake(error);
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

  // OAuth sign-in with native SDK priority (Google/Apple native → in-app browser → redirect)
  const handleOAuthError = useCallback((msg: string) => setError(msg), []);
  const handleOAuthSuccess = useCallback(() => { onClose(); onAuthSuccess?.(); }, [onClose, onAuthSuccess]);
  const { signIn: oauthSignIn, loadingProvider: oauthLoadingProvider } = useOAuthSignIn({
    onError: handleOAuthError,
    onSuccess: handleOAuthSuccess,
  });

  useEffect(() => {
    if (isOpen) {
      setAuthMode(initialMode);
      // A returning teacher signs in with a password — land on that form, not the magic link.
      setUsePassword(isTeacher && initialMode === 'signin' && !preferCode);
      setEmail((keepEmail && typedEmail) || initialEmail);
      setPassword('');
      setEmailError(null);
      setPasswordError(null);
      setError(null);
      setTeacherCheckEmail(null);
      setTeacherIntent(false);
      setEmailHint(null);
      setHintAck(false);
      setOtpStep('enter-email');
      setOtpCode('');
      setOtpCooldown(0);
    }
  }, [isOpen, initialMode, isTeacher, preferCode, initialEmail, keepEmail]);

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
    if (keepEmail) typedEmail = value;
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
        } else if (signupErrorKey(result.error)) {
          // Next to the field it is about, so the player knows which box to change.
          setPasswordError(t(signupErrorKey(result.error)!));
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

      // A session means the user is signed in RIGHT NOW (password sign-in, or
      // signup with email confirmation off). Nothing else closes this modal on
      // that transition, so closing here is what ends the flow.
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

      // Sign-in that returned neither a session nor an error: surface it rather
      // than leaving the spinner running with no outcome.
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
        // 60s cooldown matches the Supabase OTP rate limit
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
        setError(/expired or is invalid/i.test(result.error.message) ? t('auth.otp.wrongCode') : result.error.message);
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
  const [showOtpFlow, setShowOtpFlow] = useState(() => preferCode || isNative());
  useEffect(() => {
    if (!showOtpFlow && isNative()) setShowOtpFlow(true);
  }, [showOtpFlow]);

  return {
    t, language, modalRef, isOnCrazyGamesPlatform, showAuthPrompt,
    isLoading, isAnyLoading, oauthLoadingProvider, error, setError, errorShake,
    teacherCheckEmail, setTeacherCheckEmail, teacherIntent, setTeacherIntent,
    emailHint, setEmailHint, setHintAck,
    authMode, setAuthMode, usePassword, setUsePassword,
    email, setEmail, password, showPassword, setShowPassword, emailError, passwordError,
    otpStep, setOtpStep, otpCode, setOtpCode, otpCooldown, showOtpFlow,
    handleSignIn, handleEmailChange, handlePasswordChange,
    handleEmailSubmit, handleMagicLinkSubmit, handleOtpSend, handleOtpVerify,
  };
}

export type AuthModalState = ReturnType<typeof useAuthModalState>;
