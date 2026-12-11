'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { BookOpen, Loader2, Plus, X } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { NB_BLOCK, NB_INPUT, NB_PANEL, NB_PRIMARY, NB_SMALL } from '@/components/teacher/nb/nbStyles';
import { fetchRoomPosts, type FeedQuery } from '@/lib/education/teacherRoom/client';
import { ROOM_KINDS, ROOM_LANGUAGES, type RoomKind, type RoomLanguage, type RoomPost } from '@/lib/education/teacherRoom/types';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { ComposeRoomPost, type ComposeSeed } from './ComposeRoomPost';
import { RoomPostCard } from './RoomPostCard';
import { RoomReportDialog, type RoomReportTarget } from './RoomReportDialog';

type Filter = RoomKind | 'all' | 'mine' | 'saved';

/** A narrower view the feed can be in: one blog post's discussion, or the posts building on one post. */
type Focus = { blog: { slug: string; title: string } } | { buildsOn: { id: string; title: string } } | null;

export function TeacherRoom({ locale, blogTitles }: { locale: string; blogTitles: Record<string, string> }) {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const [filter, setFilter] = useState<Filter>('all');
  const [feedLanguage, setFeedLanguage] = useState<RoomLanguage | 'all'>((ROOM_LANGUAGES as readonly string[]).includes(language) ? (language as RoomLanguage) : 'all');
  const [posts, setPosts] = useState<RoomPost[] | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const searchParams = useSearchParams();
  const linkedBlog = searchParams.get('blog');
  const [focus, setFocus] = useState<Focus>(linkedBlog && blogTitles[linkedBlog] ? { blog: { slug: linkedBlog, title: blogTitles[linkedBlog] } } : null);
  const [composing, setComposing] = useState(searchParams.get('compose') === '1');
  const [seed, setSeed] = useState<ComposeSeed>(() => ({
    blog: linkedBlog && blogTitles[linkedBlog] ? { slug: linkedBlog, title: blogTitles[linkedBlog] } : undefined,
    sharePublicly: searchParams.get('public') === '1',
  }));
  const [reporting, setReporting] = useState<RoomReportTarget | null>(null);

  const from = searchParams.get('from');
  useEffect(() => {
    trackGrowthEvent('teacher_community_viewed', { locale, source: from === 'home' || from === 'after_game' ? from : 'direct' });
  }, [locale, from]);

  const query = useCallback(
    (before?: string): FeedQuery => ({
      // A focused view spans every language: the discussion of one post is small.
      language: focus ? 'all' : feedLanguage,
      kind: filter === 'all' || filter === 'mine' || filter === 'saved' ? 'all' : filter,
      mine: filter === 'mine',
      saved: filter === 'saved',
      blog: focus && 'blog' in focus ? focus.blog.slug : undefined,
      buildsOn: focus && 'buildsOn' in focus ? focus.buildsOn.id : undefined,
      before,
    }),
    [feedLanguage, filter, focus],
  );

  const load = useCallback(async () => {
    setPosts(null);
    setFailed(false);
    const res = await fetchRoomPosts(query());
    if (!res.ok) {
      setFailed(true);
      return;
    }
    setPosts(res.value.posts);
    setHasMore(res.value.hasMore);
  }, [query]);

  useEffect(() => {
    void load();
  }, [load]);

  const loadMore = async () => {
    const last = posts?.[posts.length - 1];
    if (!last || loadingMore) return;
    setLoadingMore(true);
    const res = await fetchRoomPosts(query(last.createdAt));
    setLoadingMore(false);
    if (!res.ok) return;
    setPosts((prev) => [...(prev ?? []), ...res.value.posts]);
    setHasMore(res.value.hasMore);
  };

  const replace = (next: RoomPost) => setPosts((prev) => (prev ?? []).map((p) => (p.id === next.id ? next : p)));
  const removeLocal = (id: string) => setPosts((prev) => (prev ?? []).filter((p) => p.id !== id));

  const emptyKey = focus ? 'emptyFocus' : filter === 'mine' ? 'emptyMine' : filter === 'saved' ? 'emptySaved' : 'empty';
  const filters: Filter[] = ['all', ...ROOM_KINDS, 'saved', 'mine'];

  const openCompose = (next: ComposeSeed) => {
    setSeed(next);
    setComposing(true);
  };
  const shareNew = () => openCompose(focus && 'blog' in focus ? { blog: focus.blog } : focus && 'buildsOn' in focus ? { buildsOn: focus.buildsOn } : {});

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 p-4 sm:p-6">
      <header className={cn(NB_PANEL, 'flex flex-col gap-3 p-5')}>
        <h1 className="font-neo-display text-3xl font-black">{t('teacherRoom.title')}</h1>
        <p className="leading-relaxed">{t('teacherRoom.lead')}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={shareNew} className={NB_PRIMARY}>
            <Plus className="size-5" aria-hidden="true" />
            {t('teacherRoom.share')}
          </button>
          <button type="button" onClick={() => openCompose({ sharePublicly: true })} className={cn(NB_SMALL, NB_BLOCK.yellow, 'min-h-11')}>
            {t('teacherRoom.writeForBlog')}
          </button>
          <Link href={`/${locale}/education/blog`} className={cn(NB_SMALL, NB_BLOCK.navy, 'min-h-11')}>
            <BookOpen className="size-4" aria-hidden="true" />
            {t('teacherRoom.blogLink')}
          </Link>
        </div>
      </header>

      {focus && (
        <div className={cn(NB_PANEL, 'flex items-center gap-3 px-4 py-3')}>
          <p dir="auto" className="flex-1 font-bold">
            {'blog' in focus ? t('teacherRoom.focus.blog', { title: focus.blog.title }) : t('teacherRoom.focus.buildsOn', { title: focus.buildsOn.title })}
          </p>
          <button type="button" onClick={() => setFocus(null)} aria-label={t('teacherRoom.focus.clear')} className="inline-flex min-h-11 min-w-11 items-center justify-center">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <div role="radiogroup" aria-label={t('teacherRoom.filterLabel')} className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button key={f} type="button" role="radio" aria-checked={filter === f} onClick={() => setFilter(f)} className={cn(NB_SMALL, filter === f ? NB_BLOCK.lime : NB_BLOCK.navy)}>
              {t(f === 'all' || f === 'mine' || f === 'saved' ? `teacherRoom.filter.${f}` : `teacherRoom.kind.${f}`)}
            </button>
          ))}
        </div>
        <label className="ms-auto flex items-center gap-2 text-sm font-bold">
          {t('teacherRoom.languageLabel')}
          <select value={feedLanguage} onChange={(e) => setFeedLanguage(e.target.value as RoomLanguage | 'all')} className={cn(NB_INPUT, 'w-auto py-1.5')}>
            <option value="all">{t('teacherRoom.language.all')}</option>
            {ROOM_LANGUAGES.map((l) => (
              <option key={l} value={l}>{t(`teacherRoom.language.${l}`)}</option>
            ))}
          </select>
        </label>
      </div>

      {posts === null && !failed && (
        <div className="flex justify-center py-10">
          <Loader2 className="size-8 animate-spin" aria-label={t('teacherRoom.loading')} />
        </div>
      )}

      {failed && (
        <div className={cn(NB_PANEL, 'flex flex-col items-start gap-3 p-5')} role="alert">
          <p>{t('teacherRoom.loadFailed')}</p>
          <button type="button" onClick={() => void load()} className={cn(NB_SMALL, NB_BLOCK.navy)}>
            {t('teacherRoom.retry')}
          </button>
        </div>
      )}

      {posts?.length === 0 && (
        <div className={cn(NB_PANEL, 'flex flex-col items-start gap-3 p-5')}>
          <h2 className="font-neo-display text-xl font-black">{t(`teacherRoom.${emptyKey}.title`)}</h2>
          <p>{t(`teacherRoom.${emptyKey}.body`)}</p>
          <button type="button" onClick={shareNew} className={NB_PRIMARY}>
            {t('teacherRoom.share')}
          </button>
        </div>
      )}

      {posts && posts.length > 0 && (
        <ul className="flex flex-col gap-4">
          {posts.map((post) => (
            <li key={post.id}>
              <RoomPostCard
                post={post}
                locale={locale}
                onChange={replace}
                onRemoved={removeLocal}
                onReport={(kind, id) => setReporting({ kind, id })}
                onBuildOn={(p) => openCompose({ buildsOn: { id: p.id, title: p.title } })}
                onShowBuilds={(p) => setFocus({ buildsOn: { id: p.id, title: p.title } })}
              />
            </li>
          ))}
        </ul>
      )}

      {hasMore && (
        <button type="button" onClick={() => void loadMore()} disabled={loadingMore} className={cn(NB_SMALL, NB_BLOCK.navy, 'self-center min-h-11')}>
          {loadingMore && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {t('teacherRoom.loadMore')}
        </button>
      )}

      <ComposeRoomPost
        open={composing}
        teacherId={user?.id}
        seed={seed}
        onClose={() => setComposing(false)}
        onPosted={(post) => {
          setComposing(false);
          setPosts((prev) => [post, ...(prev ?? [])]);
        }}
      />
      <RoomReportDialog
        target={reporting}
        onClose={() => setReporting(null)}
        onReported={(target) => {
          setReporting(null);
          if (target.kind === 'post') removeLocal(target.id);
        }}
      />
    </main>
  );
}
