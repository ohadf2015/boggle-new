'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Bookmark, Flag, GitBranch, Heart, ListChecks, MessageCircle, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { safeToLocaleDateString } from '@/utils/bcp47Locale';
import { NB_BLOCK, NB_PANEL, NB_SMALL } from '@/components/teacher/nb/nbStyles';
import { deleteRoomPost, setRoomHelpful, setRoomSaved } from '@/lib/education/teacherRoom/client';
import type { RoomPost } from '@/lib/education/teacherRoom/types';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { RoomComments } from './RoomComments';

const KIND_TONE = { activity: NB_BLOCK.lime, tip: NB_BLOCK.yellow, question: NB_BLOCK.cyan, lesson: NB_BLOCK.orange } as const;

export function RoomPostCard({
  post,
  locale,
  onChange,
  onRemoved,
  onReport,
  onBuildOn,
  onShowBuilds,
}: {
  post: RoomPost;
  locale: string;
  onChange: (post: RoomPost) => void;
  onRemoved: (id: string) => void;
  onReport: (kind: 'post' | 'comment', id: string) => void;
  /** Start a new post that builds on this one. */
  onBuildOn: (post: RoomPost) => void;
  /** Show the posts that build on this one. */
  onShowBuilds: (post: RoomPost) => void;
}) {
  const { t, language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const toggleHelpful = async () => {
    if (post.isMine || busy) return;
    const next = !post.markedHelpful;
    setBusy(true);
    onChange({ ...post, markedHelpful: next, helpfulCount: post.helpfulCount + (next ? 1 : -1) });
    const res = await setRoomHelpful(post.id, next);
    setBusy(false);
    if (!res.ok) {
      onChange(post);
      toast.error(t('teacherRoom.errors.FAILED'));
      return;
    }
    if (next) trackGrowthEvent('teacher_community_helpful', { post_id: post.id, kind: post.kind });
  };

  const toggleSaved = async () => {
    const next = !post.saved;
    onChange({ ...post, saved: next });
    const res = await setRoomSaved(post.id, next);
    if (!res.ok) {
      onChange(post);
      toast.error(t('teacherRoom.errors.FAILED'));
      return;
    }
    if (next) trackGrowthEvent('teacher_community_saved', { post_id: post.id, kind: post.kind });
  };

  const remove = async () => {
    if (!window.confirm(t('teacherRoom.post.deleteConfirm'))) return;
    const res = await deleteRoomPost(post.id);
    if (!res.ok) {
      toast.error(t('teacherRoom.errors.FAILED'));
      return;
    }
    onRemoved(post.id);
  };

  return (
    <article className={cn(NB_PANEL, 'flex flex-col gap-3 p-4 sm:p-5')} aria-labelledby={`room-post-${post.id}`}>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className={cn('rounded-full border-2 px-2.5 py-0.5 font-bold', KIND_TONE[post.kind])}>{t(`teacherRoom.kind.${post.kind}`)}</span>
        {post.grade && <span className="rounded-full border-2 border-edu-ink/30 px-2.5 py-0.5 font-bold">{t(`teacherRoom.grade.${post.grade}`)}</span>}
        {post.featured && <span className={cn('rounded-full border-2 px-2.5 py-0.5 font-bold', NB_BLOCK.purple)}>{t('teacherRoom.post.onBlog')}</span>}
        <span className="text-edu-ink/70">
          <span dir="auto">{post.authorName ?? t('teacherRoom.anonymous')}</span>
          {' · '}
          {safeToLocaleDateString(new Date(post.createdAt), language, { month: 'short', day: 'numeric' })}
        </span>
      </div>

      {post.buildsOn && (
        <p dir="auto" className="flex items-center gap-1.5 text-sm text-edu-ink/70">
          <GitBranch className="size-4 shrink-0" aria-hidden="true" />
          {t('teacherRoom.post.buildsOn', { title: post.buildsOn.title })}
        </p>
      )}
      {post.blogSlug && (
        <Link href={`/${locale}/education/blog/${post.blogSlug}`} className="self-start text-sm font-bold underline underline-offset-2">
          {t('teacherRoom.post.aboutBlog')}
        </Link>
      )}

      <h2 id={`room-post-${post.id}`} dir="auto" className="font-neo-display text-xl font-black leading-snug">{post.title}</h2>
      <p dir="auto" className="whitespace-pre-line leading-relaxed">{post.body}</p>

      {post.wordList && (
        <Link
          href={`/${locale}/teacher/curriculum`}
          className={cn(NB_SMALL, NB_BLOCK.navy, 'self-start')}
        >
          <ListChecks className="size-4" aria-hidden="true" />
          <span dir="auto">{t('teacherRoom.post.wordList', { name: post.wordList.name, count: post.wordList.wordCount })}</span>
        </Link>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void toggleHelpful()}
          disabled={post.isMine}
          aria-pressed={post.markedHelpful}
          className={cn(NB_SMALL, post.markedHelpful ? NB_BLOCK.pink : NB_BLOCK.navy, 'min-h-11')}
          title={post.isMine ? t('teacherRoom.post.ownHelpful') : undefined}
        >
          <Heart className={cn('size-4', post.markedHelpful && 'fill-current')} aria-hidden="true" />
          {t('teacherRoom.post.helpful', { count: post.helpfulCount })}
        </button>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className={cn(NB_SMALL, NB_BLOCK.navy, 'min-h-11')}>
          <MessageCircle className="size-4" aria-hidden="true" />
          {t('teacherRoom.post.comments', { count: post.commentCount })}
        </button>
        <button type="button" onClick={() => onBuildOn(post)} className={cn(NB_SMALL, NB_BLOCK.navy, 'min-h-11')}>
          <GitBranch className="size-4" aria-hidden="true" />
          {t('teacherRoom.post.buildOn')}
        </button>
        {post.buildCount > 0 && (
          <button type="button" onClick={() => onShowBuilds(post)} className="min-h-11 text-sm font-bold underline underline-offset-2">
            {t('teacherRoom.post.builds', { count: post.buildCount })}
          </button>
        )}
        <span className="ms-auto" />
        <button
          type="button"
          onClick={() => void toggleSaved()}
          aria-pressed={post.saved}
          aria-label={t(post.saved ? 'teacherRoom.post.unsave' : 'teacherRoom.post.save')}
          className="inline-flex min-h-11 min-w-11 items-center justify-center"
        >
          <Bookmark className={cn('size-5', post.saved && 'fill-current')} aria-hidden="true" />
        </button>
        {post.isMine ? (
          <button type="button" onClick={() => void remove()} aria-label={t('teacherRoom.post.delete')} className="inline-flex min-h-11 min-w-11 items-center justify-center">
            <Trash2 className="size-5" aria-hidden="true" />
          </button>
        ) : (
          <button type="button" onClick={() => onReport('post', post.id)} aria-label={t('teacherRoom.report.title')} className="inline-flex min-h-11 min-w-11 items-center justify-center">
            <Flag className="size-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {open && (
        <RoomComments
          postId={post.id}
          onCountChange={(delta) => onChange({ ...post, commentCount: Math.max(0, post.commentCount + delta) })}
          onReport={(id) => onReport('comment', id)}
        />
      )}
    </article>
  );
}
