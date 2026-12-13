'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import type { ClassroomBossId } from '@/shared/types/classroomBoss';
import type { BossTriesState } from './BossPreviewSheet';

/** The teacher's own free-try row for one boss (RLS: select own). A failed read is an error state, never "used". */
export function useBossTry(bossId: ClassroomBossId) {
  const [tries, setTries] = useState<BossTriesState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    setTries({ status: 'loading' });
    (async () => {
      try {
        const { data, error } = await createClient()
          .from('teacher_boss_tries')
          .select('used_at')
          .eq('boss_id', bossId)
          .maybeSingle();
        if (!alive) return;
        if (error) setTries({ status: 'error' });
        else setTries({ status: 'ready', usedAt: (data as { used_at?: string } | null)?.used_at ?? null });
      } catch {
        if (alive) setTries({ status: 'error' });
      }
    })();
    return () => {
      alive = false;
    };
  }, [bossId, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { tries, retry };
}
