'use client';

import React from 'react';
import { m } from 'framer-motion';
import { cn } from '../../lib/utils';
import type { AuthModalState } from './hooks/useAuthModalState';

/** Quick fade+slide entrance for a validation error appearing under a field. */
export const ERROR_ENTER = {
  initial: { opacity: 0, y: -4 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.15 },
} as const;

export const AUTH_INPUT_BASE = 'w-full px-4 py-3 rounded-neo border-2 bg-neo-navy-light text-white placeholder-gray-500';
export const AUTH_INPUT_FOCUS = 'focus:outline-hidden focus-visible:ring-2 focus-visible:ring-neo-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-neo-navy transition-colors';
export const AUTH_LINK_BUTTON = 'text-xs text-gray-400 hover:text-gray-300 transition-colors';
export const AUTH_SUBMIT_BUTTON = 'w-full h-12 text-base font-bold rounded-neo border-3 border-neo-black bg-neo-cyan text-neo-black hover:bg-neo-cyan/90 shadow-hard hover:shadow-hard-lg hover:-translate-y-0.5 active:translate-y-0 active:shadow-hard-pressed transition';

interface AuthEmailFieldProps {
  idPrefix: 'otp' | 'magic' | 'pwd';
  state: AuthModalState;
  children?: React.ReactNode;
}

export function AuthEmailField({ idPrefix, state, children }: AuthEmailFieldProps) {
  const { t, email, emailError, isAnyLoading, handleEmailChange } = state;
  const inputId = `${idPrefix}-email-input`;
  const errorId = `${idPrefix}-email-error`;
  return (
    <div>
      <label htmlFor={inputId} className="sr-only">{t('auth.inlineSignup.emailPlaceholder')}</label>
      <input
        id={inputId}
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => handleEmailChange(e.target.value)}
        placeholder={t('auth.inlineSignup.emailPlaceholder')}
        aria-invalid={emailError ? true : undefined}
        aria-describedby={emailError ? errorId : undefined}
        className={cn(
          AUTH_INPUT_BASE,
          AUTH_INPUT_FOCUS,
          emailError ? 'border-red-500' : 'border-slate-600 focus:border-neo-cyan'
        )}
        disabled={isAnyLoading}
        spellCheck={false}
      />
      {emailError && (
        <m.p id={errorId} role="alert" className="mt-1 text-xs text-red-400" {...ERROR_ENTER}>{emailError}</m.p>
      )}
      {children}
    </div>
  );
}
