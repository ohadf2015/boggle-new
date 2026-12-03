'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { WordSiegeTD } from '@/components/towerDefence/WordSiegeTD';
import { SAMPLE_WORDS } from '@/components/towerDefence/sampleWords';
import type { Difficulty } from '@/shared/td/types';

const num = (v: string | null) => (v && Number.isFinite(Number(v)) ? Number(v) : undefined);

function Harness() {
  const params = useSearchParams();
  return (
    <div className="h-dvh bg-neo-navy p-2 lg:p-4">
      <WordSiegeTD
        words={SAMPLE_WORDS}
        seed={num(params.get('seed'))}
        startWave={num(params.get('wave'))}
        difficulty={(['easy', 'normal', 'hard'] as const).find((d) => d === params.get('difficulty')) as Difficulty | undefined}
        debug
      />
    </div>
  );
}

/** DEV-ONLY Word Siege tower defence harness: /en/dev/td, `?seed=7&wave=5&difficulty=hard` replays a run from wave 5; window.__td exposes the live state. */
export default function DevTdPage() {
  return (
    <Suspense>
      <Harness />
    </Suspense>
  );
}
