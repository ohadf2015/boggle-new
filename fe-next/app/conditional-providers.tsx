'use client';

/**
 * Conditional Providers - Intelligently loads providers based on route
 *
 * ARCHITECTURE:
 * - EssentialProviders is ALWAYS mounted and provides base functionality
 *   (Theme, Language, Auth, Music, SFX, Haptics, Accessibility, Motion, Navigation)
 * - GameSpecificProviders are conditionally added INSIDE EssentialProviders
 *   for game pages (Socket, GameState, Achievements, Coins, etc.)
 *
 * CRITICAL: EssentialProviders must NEVER unmount during navigation.
 * This prevents issues like:
 * - Duplicate MusicProvider instances causing duplicate audio playback
 * - Loss of audio state (current track, volume, mute state)
 * - Memory leaks from unreleased Howl instances
 */

import { usePathname } from 'next/navigation';
import { ReactNode, useEffect, useMemo, useState, lazy, Suspense } from 'react';
import nextDynamic from 'next/dynamic';
import { NextIntlClientProvider } from 'next-intl';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { isHeavyGamePath } from '@/lib/perf/heavyGamePath';
import { onFirstEngagement } from '@/lib/perf/onFirstEngagement';
import { eduSectionOf, type EduSection } from '@/lib/navigation/eduSections';

const CommandPalette = lazy(() => import('@/components/CommandPalette'));
const IncomingChallengeToast = nextDynamic(() => import('@/components/friends/IncomingChallengeToast'), { ssr: false });
const InAppNotificationHost = nextDynamic(() => import('@/components/notifications/InAppNotificationHost'), { ssr: false });
const LaunchHost = lazy(() => import('@/components/landing/home/LaunchHost').then((m) => ({ default: m.LaunchHost })));
// Named chunk so `/` does not parse socket/howler/game providers. Rendered
// only when needsGameProviders is true; ssr stays on so game routes still SSR.
const GameSpecificProviders = nextDynamic(
  () => import('./providers').then((m) => m.GameSpecificProviders),
  { loading: () => null },
);
// Same split as GameSpecificProviders: a static import of EssentialProviders
// puts Auth/Music/Query/PostHog in the layout graph on every route, including
// /singleplayer where we must not parse them before first paint.
// No `loading` here on purpose. With one, next/dynamic wraps the provider in a
// Suspense boundary, its lazy chunk suspends during SSR, and React streams the
// whole page (every route's <main>) late inside <div hidden id="S:0">. Text-only
// readers (AI agents, link previews, Growth Radar's audit) skip hidden content,
// so the homepage read as 4 words. Without a boundary the server waits for the
// chunk inside the shell and the page HTML arrives in place. The chunk split is
// unchanged. Guarded by app/__tests__/conditional-providers.noHiddenMain.test.ts.
const EssentialProviders = nextDynamic(
  () => import('./essential-providers').then((m) => m.EssentialProviders),
);
import { getCachedTranslation } from '@/translations/loadTranslation';
import type { Language } from '@/shared/types/game';

interface ConditionalProvidersProps {
  children: ReactNode;
  lang: Language;
}

// Routes that need the full provider stack (Socket.IO, game state, etc.)
const GAME_ROUTES = [
  '/multiplayer',
  '/education/live',
  '/singleplayer',
  '/adventure',
  '/daily',
  '/challenge',
  '/brain',
  '/custom',
  '/party-screen',
  '/auth/callback',  // Auth callback needs full providers
  '/hebrew-multiplayer-word-game',  // SEO page
  // Social routes need Socket.IO for realtime gift/friend-request delivery
  '/friends',
  '/profile',
];

/**
 * Determines if the current route needs game-specific providers
 */
// Edu screens that host live rooms or student play; marketing, reports and the role hub need no sockets.
const GAME_STACK_EDU_SECTIONS: readonly EduSection[] = ['teacher', 'student', 'join'];

export function needsGameProviders(pathname: string | null): boolean {
  if (!pathname) return false;
  const section = eduSectionOf(pathname);
  if (section && GAME_STACK_EDU_SECTIONS.includes(section)) return true;

  // Remove locale prefix (e.g., /en/multiplayer -> /multiplayer)
  const path = pathname.replace(/^\/(en|he|sv|ja|es|ru)/, '');

  return GAME_ROUTES.some(route => path.startsWith(route));
}

/**
 * ConditionalProviders - Routes to appropriate provider stack
 *
 * IMPORTANT: EssentialProviders is ALWAYS rendered to ensure:
 * - Single MusicProvider instance (prevents duplicate music)
 * - Consistent audio state across navigation
 * - No memory leaks from provider remounting
 *
 * Game-specific providers are added conditionally inside EssentialProviders.
 */
export function ConditionalProviders({ children, lang }: ConditionalProvidersProps) {
  const pathname = usePathname();

  // Read the catalogue instead of receiving it as a prop. As a prop it crossed
  // the server→client boundary, so React serialised ~525kB of JSON into every
  // page's RSC flight payload. Both sides can source it locally: on the server
  // getCachedTranslation() require()s the file, in the browser it reads the
  // global set by the hashed <head> asset — which runs before hydration, so
  // both renders see identical strings.
  const initialTranslations = getCachedTranslation(lang);

  const needsGameStack = useMemo(() => {
    return needsGameProviders(pathname);
  }, [pathname]);

  // Command palette + launch host are landing/chrome widgets. On a fullscreen
  // game route their chunks still downloaded and evaluated inside the PSI
  // window because lazy() starts on render. Hold them until a real key/pointer.
  // Not a wrapper around children, so the LCP shell is not remounted.
  const heavy = isHeavyGamePath(pathname);
  const [chromeEngaged, setChromeEngaged] = useState(false);
  useEffect(() => {
    if (!heavy) return;
    return onFirstEngagement(() => setChromeEngaged(true));
  }, [heavy]);
  const showChromeWidgets = !heavy || chromeEngaged;
  // Inside the game stack so it shares the room socket; classroom pages never get friend challenges.
  const challengeToast = showChromeWidgets && !eduSectionOf(pathname) ? (
    <>
      <IncomingChallengeToast />
      <InAppNotificationHost />
    </>
  ) : null;

  // ALWAYS wrap with EssentialProviders first (never remounts on navigation)
  // Conditionally add game-specific providers inside
  return (
    <NextIntlClientProvider locale={lang} timeZone="UTC" messages={initialTranslations as Record<string, unknown>}>
      <NuqsAdapter>
        <EssentialProviders lang={lang} initialTranslations={initialTranslations}>
          {needsGameStack ? (
            <GameSpecificProviders>
              {children}
              {challengeToast}
            </GameSpecificProviders>
          ) : (
            <>
              {children}
              {challengeToast}
            </>
          )}
          {showChromeWidgets && (
            <Suspense fallback={null}>
              <CommandPalette />
            </Suspense>
          )}
          {showChromeWidgets && (
            <Suspense fallback={null}>
              <LaunchHost />
            </Suspense>
          )}
        </EssentialProviders>
      </NuqsAdapter>
    </NextIntlClientProvider>
  );
}
