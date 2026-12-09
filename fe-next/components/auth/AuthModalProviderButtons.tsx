'use client';

import React from 'react';
import { Loader } from '@/components/ui/Loader';
import { Reveal } from '@/components/ui/Reveal';
import { Button } from '../ui/button';
import GoogleSignInButton from './GoogleSignInButton';
import { authModalProviders } from './shared/authModalProviders';
import { isNative } from '../../utils/platform';
import { cn } from '../../lib/utils';
import type { AuthModalState } from './hooks/useAuthModalState';

interface AuthModalProviderButtonsProps {
  state: AuthModalState;
  isTeacher: boolean;
}

export function AuthModalProviderButtons({ state, isTeacher }: AuthModalProviderButtonsProps) {
  const { t, isOnCrazyGamesPlatform, showAuthPrompt, isLoading, isAnyLoading, oauthLoadingProvider, handleSignIn } = state;

  if (isOnCrazyGamesPlatform) {
    return (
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
    );
  }

  const providers = authModalProviders({ native: isNative(), teacher: isTeacher });
  // On web with a Google web client, use Google's in-page token button
  // (signInWithIdToken) so the consent screen shows OUR domain, not <ref>.supabase.co.
  const useGsiGoogleButton = !isNative() && !!process.env.NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID;

  return (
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
  );
}
