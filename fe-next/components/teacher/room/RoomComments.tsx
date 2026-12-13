'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2, Send, Trash2, Flag } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { NB_INPUT, NB_SMALL, NB_BLOCK } from '@/components/teacher/nb/nbStyles';
import { createRoomComment, deleteRoomComment, fetchRoomComments } from '@/lib/education/teacherRoom/client';
import { ROOM_LIMITS, type RoomComment } from '@/lib/education/teacherRoom/types';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { roomErrorKey } from './roomErrors';

export function RoomComments({
  postId,
  onCountChange,
  onReport,
}: {
  postId: string;
  onCountChange: (delta: number) => void;
  onReport: (id: string) => void;
}) {
  const { t } = useLanguage();
  const [comments, setComments] = useState<RoomComment[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    const res = await fetchRoomComments(postId);
    if (res.ok) setComments(res.value.comments);
    else setFailed(true);
  }, [postId]);

  useEffect(() => {
    void load();
  }, [load]);

  const send = async () => {
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    const res = await createRoomComment(postId, body);
    setSending(false);
    if (!res.ok) {
      toast.error(t(roomErrorKey(res.error)));
      return;
    }
    setComments((prev) => [...(prev ?? []), res.value.comment]);
    setDraft('');
    onCountChange(1);
    trackGrowthEvent('teacher_community_comment_completed', { post_id: postId });
  };

  const remove = async (id: string) => {
    const res = await deleteRoomComment(id);
    if (!res.ok) {
      toast.error(t('teacherRoom.errors.FAILED'));
      return;
    }
    setComments((prev) => (prev ?? []).filter((c) => c.id !== id));
    onCountChange(-1);
  };

  return (
    <div className="space-y-3 border-t-2 border-edu-ink/15 pt-3">
      {comments === null && !failed && <Loader2 className="size-5 animate-spin" aria-label={t('teacherRoom.loading')} />}
      {failed && (
        <button type="button" onClick={() => void load()} className={cn(NB_SMALL, NB_BLOCK.navy)}>
          {t('teacherRoom.comments.retry')}
        </button>
      )}
      {comments?.length === 0 && <p className="text-sm text-edu-ink/70">{t('teacherRoom.comments.empty')}</p>}
      <ul className="space-y-2">
        {comments?.map((c) => (
          <li key={c.id} className="rounded-neo-lg bg-edu-ink/5 px-3 py-2">
            <div className="flex items-center justify-between gap-2 text-xs text-edu-ink/70">
              <span dir="auto" className="font-bold">{c.authorName ?? t('teacherRoom.anonymous')}</span>
              {c.isMine ? (
                <button type="button" onClick={() => void remove(c.id)} aria-label={t('teacherRoom.comments.delete')} className="min-h-9 min-w-9 inline-flex items-center justify-center">
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              ) : (
                <button type="button" onClick={() => onReport(c.id)} aria-label={t('teacherRoom.report.title')} className="min-h-9 min-w-9 inline-flex items-center justify-center">
                  <Flag className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <p dir="auto" className="whitespace-pre-line text-sm">{c.body}</p>
          </li>
        ))}
      </ul>
      <form
        className="flex items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={ROOM_LIMITS.commentMax}
          rows={2}
          dir="auto"
          placeholder={t('teacherRoom.comments.placeholder')}
          aria-label={t('teacherRoom.comments.placeholder')}
          className={cn(NB_INPUT, 'flex-1 resize-none py-2 text-sm')}
        />
        <button type="submit" disabled={!draft.trim() || sending} aria-label={t('teacherRoom.comments.send')} className={cn(NB_SMALL, NB_BLOCK.lime, 'min-h-11')}>
          {sending ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Send className="size-5 rtl:-scale-x-100" aria-hidden="true" />}
        </button>
      </form>
    </div>
  );
}
