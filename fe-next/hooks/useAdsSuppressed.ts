'use client';

import { Capacitor } from '@capacitor/core';
import { useAuth } from '@/contexts/AuthContext';
import { useSocialCapabilities } from '@/hooks/useSocialCapabilities';
import { shouldSuppressAdsForTier } from '@/lib/families/adPolicy';

/** True when this player must not be shown an ad: a declared child, or (web) an age not loaded yet. */
export function useAdsSuppressed(): boolean {
  const { isAuthenticated, profile } = useAuth();
  const { tier, authResolved } = useSocialCapabilities();
  if (shouldSuppressAdsForTier(tier)) return true;
  // Native ads already wait for auth inside AdMobContext. Auth can settle before the profile (birth year) arrives.
  return !Capacitor.isNativePlatform() && (!authResolved || (isAuthenticated && !profile));
}
