'use client';

import React, { Suspense } from 'react';
import nextDynamic from 'next/dynamic';
import { useLanguage } from '@/contexts/LanguageContext';
import StaticGameShell from './StaticGameShell';

const SinglePlayerView = nextDynamic(() => import('@/components/singleplayer/SinglePlayerView'), {
  loading: StaticGameShell,
  ssr: false,
});

export default function BoggleWordShakeGameClient(): React.JSX.Element {
  const { dir } = useLanguage();
  return (
    <Suspense fallback={<StaticGameShell />}>
      {/* The game speaks the visitor's language; the page around it is English. */}
      <div dir={dir} className="contents">
        <SinglePlayerView />
      </div>
    </Suspense>
  );
}
