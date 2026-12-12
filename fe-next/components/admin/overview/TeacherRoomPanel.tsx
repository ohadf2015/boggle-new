'use client';

import { useCallback, useEffect, useState } from 'react';
import { clearAdminJsonCache, cachedAdminJson } from '@/lib/admin/adminJsonCache';
import { useLanguage } from '@/contexts/LanguageContext';
import { MUTED, PANEL } from '../shared/panelStyles';

interface RoomStats {
  posts: number;
  post_authors: number;
  comments: number;
  helpful: number;
  saves: number;
  builds: number;
  offered_for_blog: number;
  featured: number;
  active_teachers: number;
  hidden: number;
  reported_open: number;
}

interface QueueItem {
  kind: 'post' | 'comment';
  id: string;
  title: string | null;
  body: string;
  authorName: string | null;
  hidden: boolean;
  hiddenReason: string | null;
  reasons: string[];
  offered: boolean;
  featured: boolean;
}

const URL = '/api/admin/teacher-room';

/** Teachers' room: 30-day use (test and admin accounts left out) and the review queue. */
export function TeacherRoomPanel({ authToken }: { authToken: string }) {
  const { t, language } = useLanguage();
  const [data, setData] = useState<{ stats: RoomStats; queue: QueueItem[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    setFailed(false);
    return cachedAdminJson<{ stats: RoomStats; queue: QueueItem[] }>(URL, authToken).then(setData, () => setFailed(true));
  }, [authToken]);

  useEffect(() => {
    void load();
  }, [load]);

  const moderate = async (item: QueueItem, change: { hide: boolean } | { feature: boolean }) => {
    setBusy(item.id);
    const res = await fetch(URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: item.kind, id: item.id, ...change }),
    });
    setBusy(null);
    if (!res.ok) {
      setFailed(true);
      return;
    }
    clearAdminJsonCache();
    void load();
  };

  if (failed) {
    return (
      <div role="alert" className="flex items-center justify-between gap-3 rounded border-2 border-neo-red p-3 text-sm text-neo-red">
        {t('admin.teacherRoom.loadFailed', "Could not load the Teachers' room numbers.")}
        <button type="button" onClick={() => void load()} className="font-semibold underline">{t('common.retry', 'Retry')}</button>
      </div>
    );
  }
  if (!data) return <div className="h-28 animate-pulse rounded bg-neo-navy-elevated/30" />;

  const n = (v: number) => (v ?? 0).toLocaleString(language);
  const s = data.stats;
  const tiles: [string, string, number][] = [
    ['active', t('admin.teacherRoom.active', 'Teachers who took part'), s.active_teachers],
    ['posts', t('admin.teacherRoom.posts', 'Posts'), s.posts],
    ['authors', t('admin.teacherRoom.authors', 'Teachers who posted'), s.post_authors],
    ['comments', t('admin.teacherRoom.comments', 'Comments'), s.comments],
    ['helpful', t('admin.teacherRoom.helpful', 'Marked helpful'), s.helpful],
    ['saves', t('admin.teacherRoom.saves', 'Saved'), s.saves],
    ['builds', t('admin.teacherRoom.builds', 'Built on another post'), s.builds],
    ['offered', t('admin.teacherRoom.offered', 'Offered for the blog'), s.offered_for_blog],
    ['featured', t('admin.teacherRoom.featured', 'On the blog'), s.featured],
    ['reported', t('admin.teacherRoom.reported', 'Reported, still visible'), s.reported_open],
    ['hidden', t('admin.teacherRoom.hidden', 'Hidden'), s.hidden],
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map(([id, label, value]) => (
          <div key={id} data-testid={`room-${id}`} className={PANEL}>
            <div className="font-neo-display text-2xl leading-tight text-neo-white tabular-nums">{n(value)}</div>
            <div className={`text-xs ${MUTED}`}>{label}</div>
          </div>
        ))}
      </div>
      {data.queue.length === 0 ? (
        <p className="text-sm text-neo-cream">{t('admin.teacherRoom.queueEmpty', 'Nothing to review.')}</p>
      ) : (
        <ul className="space-y-2">
          {data.queue.map((item) => (
            <li key={`${item.kind}-${item.id}`} data-testid={`room-queue-${item.id}`} className={`${PANEL} space-y-1 text-sm text-neo-cream`}>
              <div className={`text-xs ${MUTED}`}>
                {item.kind} · {item.authorName ?? '—'} · {item.hidden ? `hidden (${item.hiddenReason})` : 'visible'}
                {item.featured ? ' · on the blog' : item.offered ? ' · offered for the blog' : ''}
                {item.reasons.length > 0 && ` · ${item.reasons.join(', ')}`}
              </div>
              {item.title && <div dir="auto" className="font-bold">{item.title}</div>}
              <p dir="auto" className="line-clamp-3 whitespace-pre-line">{item.body}</p>
              <div className="flex gap-4">
                <button type="button" disabled={busy === item.id} onClick={() => void moderate(item, { hide: !item.hidden })} className="font-semibold underline">
                  {item.hidden ? t('admin.teacherRoom.restore', 'Restore') : t('admin.teacherRoom.hide', 'Hide')}
                </button>
                {item.offered && !item.hidden && (
                  <button type="button" disabled={busy === item.id} onClick={() => void moderate(item, { feature: !item.featured })} className="font-semibold underline">
                    {item.featured ? t('admin.teacherRoom.unfeature', 'Take off the blog') : t('admin.teacherRoom.feature', 'Feature on the blog')}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
