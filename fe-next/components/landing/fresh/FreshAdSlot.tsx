'use client';

import dynamic from 'next/dynamic';
import { useCrazyGames } from '@/components/CrazyGamesSDK';
import { useMobilePortrait } from '@/hooks/useMobilePortrait';

const CrazyGamesBanner = dynamic(() => import('@/components/CrazyGamesBanner'), { ssr: false });

/**
 * The homepage's in-content ad slot. Only CrazyGames fills it, so space is held
 * there and nowhere else: the ordinary web and the native app get no empty block.
 */
export function FreshAdSlot() {
  const isMobilePortrait = useMobilePortrait();
  const { isOnCrazyGamesPlatform } = useCrazyGames();

  if (!isOnCrazyGamesPlatform) return null;
  return (
    <div className="mx-auto hidden min-h-[122px] w-full max-w-4xl px-4 sm:block sm:px-6 lg:px-8">
      {!isMobilePortrait && <CrazyGamesBanner size="728x90" className="my-4" />}
    </div>
  );
}
