'use client';

/**
 * DEV-ONLY Word Siege harness: the real engine with simulated students, feeding the same store the socket feeds.
 * /en/dev/siege?view=projector|phone|lab&students=12&ff=30
 */

import { Suspense, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { ProjectorSiegeStage } from '@/components/education/siege/ProjectorSiegeStage';
import { PhoneSiegeStrip } from '@/components/education/siege/PhoneSiegeStrip';
import { useClassroomSiegeStore } from '@/stores/classroomSiegeStore';
import { createSiege, setAim, shoot, tick, toView, type SiegeState } from '@/shared/siege/engine';
import { GameLabClient } from '../../admin/game-lab/GameLabClient';

const NAMES = ['Maya', 'Leo', 'Priya', 'Noor', 'Kai', 'Tess', 'Otto', 'Yael'];
const WORDS = ['cat', 'tea', 'sun', 'rain', 'star', 'moon', 'stone', 'tiger', 'planet', 'garden'];

function Harness() {
  const params = useSearchParams();
  const view = params.get('view') ?? 'projector';
  const students = Number(params.get('students') ?? 12);
  const ff = Number(params.get('ff') ?? 0);

  useEffect(() => {
    if (view === 'lab') return undefined;
    let clock = 0;
    let n = 0;
    let state: SiegeState = createSiege({ seed: 'dev', students, roundSeconds: 120, now: 0 });
    NAMES.forEach((name, i) => (state = setAim(state, name, i % 3)));
    const step = () => {
      clock += 1000;
      state = tick(state, clock);
      for (let i = 0; i < Math.max(1, Math.round(students / 14)); i++) {
        n += 1;
        state = shoot(state, { username: n % 4 === 0 ? 'Maya' : NAMES[n % NAMES.length]!, word: WORDS[(n * 7) % WORDS.length]!, fromLesson: n % 17 === 0, now: clock }).state;
      }
      useClassroomSiegeStore.getState().receiveState(toView(state, clock));
    };
    for (let i = 0; i < ff; i++) step();
    useClassroomSiegeStore.getState().receiveState(toView(state, clock));
    const timer = setInterval(step, 1000);
    return () => clearInterval(timer);
  }, [view, students, ff]);

  if (view === 'lab') return <GameLabClient />;
  if (view === 'phone') {
    return (
      <div className="min-h-dvh bg-neo-navy pt-16">
        <PhoneSiegeStrip socket={null} me="Maya" />
      </div>
    );
  }
  return (
    <div className="flex h-dvh flex-col">
      <ProjectorSiegeStage remainingTime={74} joinCode="K7PQ2X" />
    </div>
  );
}

export default function DevSiegePage() {
  return (
    <Suspense>
      <Harness />
    </Suspense>
  );
}
