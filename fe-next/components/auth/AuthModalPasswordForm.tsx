'use client';

import React from 'react';
import { m } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import { Loader } from '@/components/ui/Loader';
import { Button } from '../ui/button';
import { EmailDomainHint } from './EmailDomainHint';
import { emailDomain, looksLikeSchoolDomain } from '@/lib/auth/emailDomainHint';
import { cn } from '../../lib/utils';
import { AuthEmailField, AUTH_INPUT_FOCUS, AUTH_LINK_BUTTON, AUTH_SUBMIT_BUTTON, ERROR_ENTER } from './AuthEmailField';
import type { AuthModalState } from './hooks/useAuthModalState';

interface PasswordFormArgs {
  state: AuthModalState;
  isTeacher: boolean;
  signupHref?: string;
}

export function passwordForm({ state, isTeacher, signupHref }: PasswordFormArgs) {
  const {
    t, authMode, setAuthMode, email, setEmail, password, showPassword, setShowPassword,
    emailError, passwordError, emailHint, setEmailHint, setHintAck, teacherIntent, setTeacherIntent,
    isLoading, isAnyLoading, setUsePassword, handlePasswordChange, handleEmailSubmit,
  } = state;

  return (
    <form onSubmit={handleEmailSubmit} className="space-y-3">
      <AuthEmailField idPrefix="pwd" state={state}>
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
      </AuthEmailField>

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
            aria-describedby={passwordError ? 'pwd-password-error' : authMode === 'signup' ? 'pwd-password-hint' : undefined}
            className={cn(
              'w-full px-4 py-3 pe-12 rounded-neo border-2 bg-neo-navy-light text-white placeholder-gray-500',
              AUTH_INPUT_FOCUS,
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
        {passwordError ? (
          <m.p id="pwd-password-error" role="alert" className="mt-1 text-xs text-red-400" {...ERROR_ENTER}>{passwordError}</m.p>
        ) : authMode === 'signup' && (
          <p id="pwd-password-hint" data-testid="auth-password-hint" className="mt-1 text-xs text-gray-300">
            {t('auth.inlineSignup.passwordHint')}
          </p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isAnyLoading || !email || !password || !!emailError || !!passwordError}
        className={AUTH_SUBMIT_BUTTON}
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
            className={AUTH_LINK_BUTTON}
          >
            {t('auth.noAccount')}
          </a>
        ) : (
          <button
            type="button"
            onClick={() => setAuthMode(authMode === 'signup' ? 'signin' : 'signup')}
            className={AUTH_LINK_BUTTON}
          >
            {authMode === 'signup'
              ? (t('auth.alreadyHaveAccount'))
              : (t('auth.noAccount'))}
          </button>
        )}
        <button
          type="button"
          onClick={() => setUsePassword(false)}
          className={AUTH_LINK_BUTTON}
        >
          {t('auth.magicLink.useMagicLink')}
        </button>
      </div>
    </form>
  );
}
