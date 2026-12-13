'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useRecentClassroomGames } from '@/hooks/useRecentClassroomGames';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { supabase } from '@/lib/supabase';
import { fetchWithAuth } from '@/utils/authFetch';
import { certificateView, type CertificateView, type ProSetState } from '@/lib/education/certificates/certificateView';
import type { Certificate } from '@/lib/education/certificates/classCertificates';
import type { RecentClassroomGame } from '@/lib/supabase/analyticsLastGame';

const GAMES_SCANNED = 12;

export type CertificatesStatus = 'loading' | 'error' | 'missing' | 'ready';

export interface ClassCertificates {
  status: CertificatesStatus;
  game: RecentClassroomGame | null;
  view: CertificateView | null;
  className: string;
  refresh: () => void;
  retryClass: () => void;
}

/** One class game's certificates: the podium from the game the teacher can read, the whole class from the Pro route. */
export function useClassCertificates(classroomId: string, gameCode: string): ClassCertificates {
  const { t } = useLanguage();
  const fetched = useRecentClassroomGames({ classroomId, limit: GAMES_SCANNED });
  const teacherPro = useTeacherPro();
  const refreshPro = teacherPro.refresh;
  const [denied, setDenied] = useState(false);
  const entitlement = denied ? { ...teacherPro, hasPro: false, known: true } : teacherPro;
  const [className, setClassName] = useState('');
  const [proSet, setProSet] = useState<ProSetState>({ status: 'idle' });
  const [attempt, setAttempt] = useState(0);
  const fallbackName = t('teacher.lastGame.studentFallback');
  const game = fetched.games.find((g) => g.gameCode === gameCode) ?? null;
  const pro = entitlement.hasPro && !entitlement.loading;

  useEffect(() => {
    if (!classroomId || !supabase) return;
    let live = true;
    void supabase
      .from('classrooms')
      .select('name')
      .eq('id', classroomId)
      .maybeSingle()
      .then(({ data }) => {
        if (live && data && typeof (data as { name?: unknown }).name === 'string') setClassName((data as { name: string }).name);
      });
    return () => {
      live = false;
    };
  }, [classroomId]);

  const hasGame = !!game;
  useEffect(() => {
    if (!pro || !hasGame) return;
    let live = true;
    setProSet({ status: 'loading' });
    const query = new URLSearchParams({ game: gameCode, fallback: fallbackName });
    fetchWithAuth(`/api/education/classroom/${classroomId}/certificates?${query}`)
      .then(async (res) => {
        if (res.status === 402) {
          if (live) {
            setDenied(true);
            void refreshPro();
          }
          return;
        }
        const body = res.ok ? ((await res.json()) as { certificates?: Certificate[] }) : null;
        if (!live) return;
        setProSet(body?.certificates ? { status: 'ready', certificates: body.certificates } : { status: 'error' });
      })
      .catch(() => {
        if (live) setProSet({ status: 'error' });
      });
    return () => {
      live = false;
    };
  }, [pro, hasGame, classroomId, gameCode, fallbackName, attempt, refreshPro]);

  const status: CertificatesStatus = fetched.isLoading ? 'loading' : fetched.error ? 'error' : game ? 'ready' : 'missing';
  return {
    status,
    game,
    view: game ? certificateView({ players: game.players, fallbackName, entitlement, proSet }) : null,
    className,
    refresh: () => void fetched.refresh(),
    retryClass: () => setAttempt((n) => n + 1),
  };
}
