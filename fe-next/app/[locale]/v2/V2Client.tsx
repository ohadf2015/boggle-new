'use client';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { dialServer } from '@/components/v2/link/socketLink';
import { useMusic } from '@/contexts/MusicContext';
import type { DailyGame, GameId } from '@/shared/v2/types';
import { useOverlayQuietZoneClaim } from '@/lib/overlayQuietZone';

// Nothing of the game exists before the browser runs it, and no other page pays for its 3D code.
const V2App = dynamic(() => import('@/components/v2/V2App'), { ssr: false });

export default function V2Client({ locale, code, daily, game }: { locale: string; code: string; daily?: DailyGame; game?: GameId }) {
  const router = useRouter();
  const { stopMusic } = useMusic();
  // The game brings its own music, and nothing may pop up over a running round.
  useEffect(() => stopMusic(400), [stopMusic]);
  useOverlayQuietZoneClaim(true, 'v2');
  return <V2App locale={locale} code={code} daily={daily} game={game} dial={dialServer} onExit={() => router.push(daily ? `/${locale}/daily?from=home` : `/${locale}`)} />;
}
