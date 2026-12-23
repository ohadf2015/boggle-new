'use client';

import React from 'react';
import { Mail, Wand2 } from 'lucide-react';
import { Loader } from '@/components/ui/Loader';
import { Button } from '../ui/button';
import { AuthEmailField, AUTH_LINK_BUTTON, AUTH_SUBMIT_BUTTON } from './AuthEmailField';
import { passwordForm } from './AuthModalPasswordForm';
import type { AuthModalState } from './hooks/useAuthModalState';

interface SectionProps {
  state: AuthModalState;
}

function otpEmailForm(state: AuthModalState) {
  const { t, email, emailError, isLoading, isAnyLoading, setUsePassword, handleOtpSend } = state;
  return (
    <form onSubmit={handleOtpSend} className="space-y-3">
      <AuthEmailField idPrefix="otp" state={state} />
      <Button
        type="submit"
        disabled={isAnyLoading || !email || !!emailError}
        className={`${AUTH_SUBMIT_BUTTON} flex items-center justify-center gap-2`}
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
        <button type="button" onClick={() => setUsePassword(true)} className={AUTH_LINK_BUTTON}>
          {t('auth.magicLink.usePassword')}
        </button>
      </div>
    </form>
  );
}

export function AuthCodeEntry({ state, label }: { state: AuthModalState; label: React.ReactNode }) {
  const { t, otpCode, setOtpCode, isLoading, isAnyLoading, handleOtpVerify, teacherCheckEmail, error } = state;
  return (
    <form onSubmit={handleOtpVerify} className="space-y-3">
      <label htmlFor="otp-code-input" className="block text-sm text-gray-300 edu-sky:text-edu-ink/85">{label}</label>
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
      {teacherCheckEmail && error && <p role="alert" className="text-sm font-bold text-red-300 edu-sky:text-red-700">{error}</p>}
      <Button
        type="submit"
        disabled={isAnyLoading || otpCode.length !== 6}
        className={AUTH_SUBMIT_BUTTON}
        asChild={false}
      >
        {isLoading === 'otp-verify' ? <Loader size="sm" /> : t('auth.otp.verify')}
      </Button>
    </form>
  );
}

function otpCodeForm(state: AuthModalState) {
  const { t, email, setOtpCode, otpCooldown, setOtpStep, setError, handleOtpSend } = state;
  return (
    <div className="space-y-3">
      <AuthCodeEntry state={state} label={<>{t('auth.otp.codeSentTo')} <span className="font-bold text-white">{email}</span></>} />
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => { setOtpStep('enter-email'); setOtpCode(''); setError(null); }}
          className={AUTH_LINK_BUTTON}
        >
          {t('auth.otp.changeEmail')}
        </button>
        <button
          type="button"
          onClick={handleOtpSend as unknown as React.MouseEventHandler}
          disabled={otpCooldown > 0}
          className={`${AUTH_LINK_BUTTON} disabled:opacity-40`}
        >
          {otpCooldown > 0 ? `${t('auth.otp.resend')} (${otpCooldown}s)` : t('auth.otp.resend')}
        </button>
      </div>
    </div>
  );
}

function magicLinkForm(state: AuthModalState) {
  const { t, email, emailError, isLoading, isAnyLoading, setUsePassword, handleMagicLinkSubmit } = state;
  return (
    <form onSubmit={handleMagicLinkSubmit} className="space-y-3">
      <AuthEmailField idPrefix="magic" state={state} />

      <Button
        type="submit"
        disabled={isAnyLoading || !email || !!emailError}
        className={`${AUTH_SUBMIT_BUTTON} flex items-center justify-center gap-2`}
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
        <button type="button" onClick={() => setUsePassword(true)} className={AUTH_LINK_BUTTON}>
          {t('auth.magicLink.usePassword')}
        </button>
      </div>
    </form>
  );
}

interface AuthModalEmailSectionProps extends SectionProps {
  isTeacher: boolean;
  signupHref?: string;
}

export function AuthModalEmailSection({ state, isTeacher, signupHref }: AuthModalEmailSectionProps) {
  const { t, usePassword, showOtpFlow, otpStep } = state;
  // Plain render functions, not components: each form stays a <form> at the same tree
  // position, so React reuses the DOM and keyboard focus survives a form switch.
  let form: React.ReactNode;
  if (usePassword) form = passwordForm({ state, isTeacher, signupHref });
  else if (!showOtpFlow) form = magicLinkForm(state);
  else form = otpStep === 'enter-email' ? otpEmailForm(state) : otpCodeForm(state);

  return (
    <div className="mt-5">
      <div className="flex items-center gap-3 mb-4">
        <div className="flex-1 h-px bg-slate-600" />
        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
          {t('auth.magicLink.divider')}
        </span>
        <div className="flex-1 h-px bg-slate-600" />
      </div>
      {form}
    </div>
  );
}
