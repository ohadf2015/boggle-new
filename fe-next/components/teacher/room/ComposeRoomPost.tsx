'use client';

import { useEffect, useState } from 'react';
import { Lightbulb, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { Dialog } from '@/components/ui/dialog';
import { NbDialogBody, NbDialogContent, NbDialogFooter, NbDialogHeader } from '@/components/teacher/nb/NbDialog';
import { NB_BLOCK, NB_INPUT, NB_PRIMARY, NB_SMALL } from '@/components/teacher/nb/nbStyles';
import { createRoomPost } from '@/lib/education/teacherRoom/client';
import { ROOM_GRADES, ROOM_KINDS, ROOM_LANGUAGES, ROOM_LIMITS, type RoomGrade, type RoomKind, type RoomLanguage, type RoomPost } from '@/lib/education/teacherRoom/types';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { roomErrorKey } from './roomErrors';

const asLanguage = (l: string): RoomLanguage => ((ROOM_LANGUAGES as readonly string[]).includes(l) ? (l as RoomLanguage) : 'en');

/** What a new post starts from: a post it builds on, a blog post it discusses, or an offer to the blog. */
export interface ComposeSeed {
  buildsOn?: { id: string; title: string };
  blog?: { slug: string; title: string };
  sharePublicly?: boolean;
}

export function ComposeRoomPost({
  open,
  teacherId,
  seed,
  onClose,
  onPosted,
}: {
  open: boolean;
  teacherId: string | undefined;
  seed?: ComposeSeed;
  onClose: () => void;
  onPosted: (post: RoomPost) => void;
}) {
  const { t, language } = useLanguage();
  const [kind, setKind] = useState<RoomKind>('activity');
  const [postLanguage, setPostLanguage] = useState<RoomLanguage>(asLanguage(language));
  const [grade, setGrade] = useState<RoomGrade | ''>('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [lessonId, setLessonId] = useState('');
  const [sharePublicly, setSharePublicly] = useState(false);

  useEffect(() => {
    if (open) setSharePublicly(Boolean(seed?.sharePublicly));
  }, [open, seed?.sharePublicly]);
  const [lists, setLists] = useState<{ id: string; name: string }[]>([]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!open || !teacherId || !supabase) return;
    let alive = true;
    void supabase
      .from('vocabulary_lessons')
      .select('id, name')
      .eq('teacher_id', teacherId)
      .order('created_at', { ascending: false })
      .limit(50)
      .then(({ data }) => {
        if (alive) setLists((data as { id: string; name: string }[] | null) ?? []);
      });
    return () => {
      alive = false;
    };
  }, [open, teacherId]);

  const ready = title.trim().length >= ROOM_LIMITS.titleMin && body.trim().length >= ROOM_LIMITS.bodyMin;

  const submit = async () => {
    if (!ready || sending) return;
    setSending(true);
    const res = await createRoomPost({
      kind,
      language: postLanguage,
      grade: grade || null,
      title,
      body,
      lessonId: lessonId || null,
      buildsOnId: seed?.buildsOn?.id ?? null,
      blogSlug: seed?.blog?.slug ?? null,
      sharePublicly,
    });
    setSending(false);
    if (!res.ok) {
      toast.error(t(res.field === 'lessonId' && res.error === 'MODERATION' ? 'teacherRoom.compose.listModeration' : roomErrorKey(res.error)));
      return;
    }
    trackGrowthEvent('teacher_community_post_completed', {
      kind,
      language: postLanguage,
      grade: grade || 'none',
      with_list: Boolean(lessonId),
      builds_on: Boolean(seed?.buildsOn),
      blog_slug: seed?.blog?.slug ?? 'none',
      offered_for_blog: sharePublicly,
    });
    toast.success(t('teacherRoom.compose.posted'));
    setTitle('');
    setBody('');
    setLessonId('');
    onPosted(res.value.post);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <NbDialogContent size="md">
        <NbDialogHeader
          color="lime"
          icon={<Lightbulb className="size-6" strokeWidth={3} aria-hidden="true" />}
          title={t('teacherRoom.compose.title')}
          description={t('teacherRoom.compose.description')}
          closeLabel={t('common.close')}
        />
        <NbDialogBody className="space-y-4">
          {seed?.buildsOn && (
            <p dir="auto" className="rounded-neo-lg bg-edu-ink/5 px-3 py-2 text-sm">{t('teacherRoom.compose.buildingOn', { title: seed.buildsOn.title })}</p>
          )}
          {seed?.blog && (
            <p dir="auto" className="rounded-neo-lg bg-edu-ink/5 px-3 py-2 text-sm">{t('teacherRoom.compose.aboutBlog', { title: seed.blog.title })}</p>
          )}
          <div role="radiogroup" aria-label={t('teacherRoom.compose.kind')} className="flex flex-wrap gap-2">
            {ROOM_KINDS.map((k) => (
              <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)} className={cn(NB_SMALL, kind === k ? NB_BLOCK.lime : NB_BLOCK.navy)}>
                {t(`teacherRoom.kind.${k}`)}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm font-bold">
              {t('teacherRoom.compose.language')}
              <select value={postLanguage} onChange={(e) => setPostLanguage(e.target.value as RoomLanguage)} className={cn(NB_INPUT, 'py-2')}>
                {ROOM_LANGUAGES.map((l) => (
                  <option key={l} value={l}>{t(`teacherRoom.language.${l}`)}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm font-bold">
              {t('teacherRoom.compose.grade')}
              <select value={grade} onChange={(e) => setGrade(e.target.value as RoomGrade | '')} className={cn(NB_INPUT, 'py-2')}>
                <option value="">{t('teacherRoom.compose.anyGrade')}</option>
                {ROOM_GRADES.map((g) => (
                  <option key={g} value={g}>{t(`teacherRoom.grade.${g}`)}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1 text-sm font-bold">
            {t('teacherRoom.compose.titleLabel')}
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={ROOM_LIMITS.titleMax} dir="auto" placeholder={t(`teacherRoom.compose.titlePlaceholder.${kind}`)} className={cn(NB_INPUT, 'py-2')} />
          </label>

          <label className="flex flex-col gap-1 text-sm font-bold">
            {t('teacherRoom.compose.bodyLabel')}
            <textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={ROOM_LIMITS.bodyMax} rows={6} dir="auto" placeholder={t(`teacherRoom.compose.bodyPlaceholder.${kind}`)} className={cn(NB_INPUT, 'resize-y py-2')} />
          </label>

          {lists.length > 0 && (
            <label className="flex flex-col gap-1 text-sm font-bold">
              {t('teacherRoom.compose.attachList')}
              <select value={lessonId} onChange={(e) => setLessonId(e.target.value)} className={cn(NB_INPUT, 'py-2')}>
                <option value="">{t('teacherRoom.compose.noList')}</option>
                {lists.map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
              {lessonId && <span className="text-xs font-normal text-edu-ink/70">{t('teacherRoom.compose.attachNote')}</span>}
            </label>
          )}

          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" checked={sharePublicly} onChange={(e) => setSharePublicly(e.target.checked)} className="mt-1 size-5 shrink-0" />
            <span>
              <span className="font-bold">{t('teacherRoom.compose.sharePublicly')}</span>
              <span className="block text-xs text-edu-ink/70">{t('teacherRoom.compose.sharePubliclyNote')}</span>
            </span>
          </label>

          <p className="text-xs text-edu-ink/70">{t('teacherRoom.compose.guidelines')}</p>
        </NbDialogBody>
        <NbDialogFooter>
          <button type="button" disabled={!ready || sending} onClick={() => void submit()} className={cn(NB_PRIMARY, 'w-full sm:w-auto')}>
            {sending && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
            {t('teacherRoom.compose.submit')}
          </button>
        </NbDialogFooter>
      </NbDialogContent>
    </Dialog>
  );
}
