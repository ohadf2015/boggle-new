'use client';

import { useEffect, useRef } from 'react';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import { useCrazyGames } from '@/components/CrazyGamesSDK';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { savePendingOnboardingProfile } from '@/utils/onboardingStorage';
import { isNative } from '@/utils/platform';
import { validateUsername } from '@/utils/validation';
import { KEEP_NAME_ROW, KeepNameText, googleConfigured } from './EntryKeepNameSkeleton';

const SOURCE = 'mp_entry_name';

/** Guests only: Google sign-in that carries the name on the card into the new account. */
export function EntryKeepName({ name }: { name: string }) {
  const { isOnCrazyGamesPlatform } = useCrazyGames();
  const hidden = !googleConfigured() || isNative() || isOnCrazyGamesPlatform;
  const shownRef = useRef(false);

  useEffect(() => {
    if (hidden || shownRef.current) return;
    shownRef.current = true;
    trackGrowthEvent('signup_prompt_shown', { source: SOURCE, surface: SOURCE, trigger: SOURCE });
  }, [hidden]);

  if (hidden) return null;

  // A new account takes its Google name unless the player chose one, and tapping here is choosing this one.
  const keepName = () => {
    const displayName = name.trim();
    if (validateUsername(displayName).isValid) savePendingOnboardingProfile({ displayName, nameEdited: true });
  };

  return (
    <div data-testid="entry-keep-name" className={KEEP_NAME_ROW}>
      <KeepNameText />
      {/* Google stacks two boxes for a frame while it draws; a fixed height keeps the play buttons still. */}
      <GoogleSignInButton analyticsSource={SOURCE} onIntent={keepName} className="h-[50px] w-full" />
    </div>
  );
}
