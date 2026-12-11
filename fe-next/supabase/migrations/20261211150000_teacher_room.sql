-- Teachers' room (/[locale]/teacher/community): teachers share activities, tips,
-- questions and lesson ideas, optionally with one of their word lists, and others
-- mark them helpful, save them, comment, build on them and report them. A post can
-- discuss a teachers' blog post (blog_slug), and an author can offer a post for the
-- public teachers' blog (share_publicly); only an admin features it (featured_at).
-- Teachers only: students never see the room.
--
-- Counts are read with embedded aggregates, never stored on the post, so no author
-- can rewrite them. Users get no UPDATE policy: hiding goes through the definer RPCs.
-- Not added to supabase_realtime (no consumer; see .claude/rules/50-supabase-perf.md).

CREATE OR REPLACE FUNCTION public.is_teacher_room_member()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = (SELECT auth.uid())
      AND (p.is_admin = true OR p.user_role IN ('teacher', 'admin'))
  );
$$;
REVOKE EXECUTE ON FUNCTION public.is_teacher_room_member() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_teacher_room_member() TO authenticated, service_role;

CREATE TABLE IF NOT EXISTS public.teacher_room_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  author_name text NULL CHECK (author_name IS NULL OR char_length(author_name) <= 60),
  kind text NOT NULL CHECK (kind IN ('activity', 'tip', 'question', 'lesson')),
  language text NOT NULL CHECK (language IN ('en', 'he', 'sv', 'ja', 'es', 'ru')),
  grade_band text NULL CHECK (grade_band IS NULL OR grade_band IN ('k-2', '3-5', '6-8', '9-12', 'adult')),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 3 AND 120),
  body text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 3 AND 4000),
  lesson_id uuid NULL REFERENCES public.vocabulary_lessons(id) ON DELETE SET NULL,
  builds_on_id uuid NULL REFERENCES public.teacher_room_posts(id) ON DELETE SET NULL,
  blog_slug text NULL CHECK (blog_slug IS NULL OR blog_slug ~ '^[a-z0-9-]{1,80}$'),
  share_publicly boolean NOT NULL DEFAULT false,
  featured_at timestamptz NULL,
  hidden_at timestamptz NULL,
  hidden_reason text NULL CHECK (hidden_reason IS NULL OR hidden_reason IN ('reports', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS teacher_room_posts_feed_idx
  ON public.teacher_room_posts (language, created_at DESC) WHERE hidden_at IS NULL;
CREATE INDEX IF NOT EXISTS teacher_room_posts_author_idx ON public.teacher_room_posts (author_id, created_at DESC);
CREATE INDEX IF NOT EXISTS teacher_room_posts_lesson_idx ON public.teacher_room_posts (lesson_id) WHERE lesson_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS teacher_room_posts_builds_on_idx ON public.teacher_room_posts (builds_on_id) WHERE builds_on_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS teacher_room_posts_blog_idx ON public.teacher_room_posts (blog_slug, created_at DESC) WHERE blog_slug IS NOT NULL;
CREATE INDEX IF NOT EXISTS teacher_room_posts_featured_idx
  ON public.teacher_room_posts (featured_at DESC) WHERE featured_at IS NOT NULL AND hidden_at IS NULL;

CREATE TABLE IF NOT EXISTS public.teacher_room_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.teacher_room_posts(id) ON DELETE CASCADE,
  author_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  author_name text NULL CHECK (author_name IS NULL OR char_length(author_name) <= 60),
  body text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 1000),
  hidden_at timestamptz NULL,
  hidden_reason text NULL CHECK (hidden_reason IS NULL OR hidden_reason IN ('reports', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS teacher_room_comments_post_idx ON public.teacher_room_comments (post_id, created_at);
CREATE INDEX IF NOT EXISTS teacher_room_comments_author_idx ON public.teacher_room_comments (author_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.teacher_room_helpful (
  post_id uuid NOT NULL REFERENCES public.teacher_room_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, user_id)
);
CREATE INDEX IF NOT EXISTS teacher_room_helpful_user_idx ON public.teacher_room_helpful (user_id);

CREATE TABLE IF NOT EXISTS public.teacher_room_saves (
  post_id uuid NOT NULL REFERENCES public.teacher_room_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, user_id)
);
CREATE INDEX IF NOT EXISTS teacher_room_saves_user_idx ON public.teacher_room_saves (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.teacher_room_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_kind text NOT NULL CHECK (item_kind IN ('post', 'comment')),
  item_id uuid NOT NULL,
  reporter_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  reason text NOT NULL CHECK (reason IN ('inappropriate', 'spam', 'offensive', 'off_topic')),
  details text NULL CHECK (details IS NULL OR char_length(details) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (item_kind, item_id, reporter_id)
);
CREATE INDEX IF NOT EXISTS teacher_room_reports_item_idx ON public.teacher_room_reports (item_kind, item_id);

-- A post's own insert policy cannot read teacher_room_posts (Postgres refuses the recursion),
-- so "the post it builds on is still visible" is checked through this definer helper.
CREATE OR REPLACE FUNCTION public.teacher_room_post_visible(p_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM teacher_room_posts WHERE id = p_id AND hidden_at IS NULL);
$$;
REVOKE EXECUTE ON FUNCTION public.teacher_room_post_visible(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.teacher_room_post_visible(uuid) TO authenticated, service_role;

ALTER TABLE public.teacher_room_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_room_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_room_helpful ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_room_saves ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_room_reports ENABLE ROW LEVEL SECURITY;

-- Posts: members read what is not hidden, authors also read their own; members write their own.
CREATE POLICY teacher_room_posts_select ON public.teacher_room_posts
  FOR SELECT TO authenticated
  USING ((hidden_at IS NULL AND (SELECT public.is_teacher_room_member())) OR author_id = (SELECT auth.uid()));
CREATE POLICY teacher_room_posts_insert ON public.teacher_room_posts
  FOR INSERT TO authenticated
  WITH CHECK (
    author_id = (SELECT auth.uid()) AND hidden_at IS NULL AND featured_at IS NULL AND (SELECT public.is_teacher_room_member())
    AND (builds_on_id IS NULL OR public.teacher_room_post_visible(builds_on_id))
    AND (lesson_id IS NULL OR EXISTS (SELECT 1 FROM vocabulary_lessons l WHERE l.id = lesson_id AND l.teacher_id = (SELECT auth.uid())))
  );
CREATE POLICY teacher_room_posts_delete ON public.teacher_room_posts
  FOR DELETE TO authenticated
  USING (author_id = (SELECT auth.uid()));

CREATE POLICY teacher_room_comments_select ON public.teacher_room_comments
  FOR SELECT TO authenticated
  USING ((hidden_at IS NULL AND (SELECT public.is_teacher_room_member())) OR author_id = (SELECT auth.uid()));
CREATE POLICY teacher_room_comments_insert ON public.teacher_room_comments
  FOR INSERT TO authenticated
  WITH CHECK (
    author_id = (SELECT auth.uid()) AND hidden_at IS NULL AND (SELECT public.is_teacher_room_member())
    AND EXISTS (SELECT 1 FROM teacher_room_posts p WHERE p.id = post_id AND p.hidden_at IS NULL)
  );
CREATE POLICY teacher_room_comments_delete ON public.teacher_room_comments
  FOR DELETE TO authenticated
  USING (author_id = (SELECT auth.uid()));

CREATE POLICY teacher_room_helpful_select ON public.teacher_room_helpful
  FOR SELECT TO authenticated
  USING ((SELECT public.is_teacher_room_member()));
CREATE POLICY teacher_room_helpful_insert ON public.teacher_room_helpful
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid()) AND (SELECT public.is_teacher_room_member())
    AND EXISTS (SELECT 1 FROM teacher_room_posts p WHERE p.id = post_id AND p.hidden_at IS NULL AND p.author_id <> (SELECT auth.uid()))
  );
CREATE POLICY teacher_room_helpful_delete ON public.teacher_room_helpful
  FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));
-- Saves are private to the saver.
CREATE POLICY teacher_room_saves_select ON public.teacher_room_saves
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));
CREATE POLICY teacher_room_saves_insert ON public.teacher_room_saves
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid()) AND (SELECT public.is_teacher_room_member())
    AND EXISTS (SELECT 1 FROM teacher_room_posts p WHERE p.id = post_id AND p.hidden_at IS NULL)
  );
CREATE POLICY teacher_room_saves_delete ON public.teacher_room_saves
  FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));
-- Reports: no direct policies; written only through report_teacher_room_item.

-- Flood guard (10 posts, 60 comments per teacher per rolling day) and the shown name,
-- taken from the author's profile so a direct insert cannot post under another name.
CREATE OR REPLACE FUNCTION public.teacher_room_rate_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_recent integer;
BEGIN
  SELECT nullif(left(btrim(coalesce(display_name, username, '')), 60), '') INTO NEW.author_name
    FROM profiles WHERE id = NEW.author_id;
  IF TG_TABLE_NAME = 'teacher_room_posts' THEN
    SELECT count(*) INTO v_recent FROM teacher_room_posts
      WHERE author_id = NEW.author_id AND created_at > now() - interval '1 day';
    IF v_recent >= 10 THEN RAISE EXCEPTION 'teacher_room_rate_limited' USING errcode = 'P0001'; END IF;
  ELSE
    SELECT count(*) INTO v_recent FROM teacher_room_comments
      WHERE author_id = NEW.author_id AND created_at > now() - interval '1 day';
    IF v_recent >= 60 THEN RAISE EXCEPTION 'teacher_room_rate_limited' USING errcode = 'P0001'; END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER teacher_room_posts_rate_limit BEFORE INSERT ON public.teacher_room_posts
  FOR EACH ROW EXECUTE FUNCTION public.teacher_room_rate_limit();
CREATE TRIGGER teacher_room_comments_rate_limit BEFORE INSERT ON public.teacher_room_comments
  FOR EACH ROW EXECUTE FUNCTION public.teacher_room_rate_limit();
REVOKE EXECUTE ON FUNCTION public.teacher_room_rate_limit() FROM public, anon, authenticated;

-- Report a post or comment once; 3 distinct reporters hide it until an admin looks.
-- The floor of 3 matches AUTO_FLAG_THRESHOLD in backend/modules/ugcModeration.ts.
CREATE OR REPLACE FUNCTION public.report_teacher_room_item(p_kind text, p_id uuid, p_reason text, p_details text DEFAULT NULL)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_reports integer;
BEGIN
  IF v_uid IS NULL OR NOT public.is_teacher_room_member()
     OR p_kind NOT IN ('post', 'comment')
     OR p_reason NOT IN ('inappropriate', 'spam', 'offensive', 'off_topic') THEN
    RETURN false;
  END IF;
  IF p_kind = 'post' AND NOT EXISTS (SELECT 1 FROM teacher_room_posts WHERE id = p_id AND hidden_at IS NULL AND author_id <> v_uid) THEN
    RETURN false;
  END IF;
  IF p_kind = 'comment' AND NOT EXISTS (SELECT 1 FROM teacher_room_comments WHERE id = p_id AND hidden_at IS NULL AND author_id <> v_uid) THEN
    RETURN false;
  END IF;

  INSERT INTO teacher_room_reports (item_kind, item_id, reporter_id, reason, details)
  VALUES (p_kind, p_id, v_uid, p_reason, left(p_details, 500))
  ON CONFLICT (item_kind, item_id, reporter_id) DO NOTHING;

  SELECT count(*) INTO v_reports FROM teacher_room_reports WHERE item_kind = p_kind AND item_id = p_id;
  IF v_reports >= 3 THEN
    IF p_kind = 'post' THEN
      UPDATE teacher_room_posts SET hidden_at = now(), hidden_reason = 'reports' WHERE id = p_id AND hidden_at IS NULL;
    ELSE
      UPDATE teacher_room_comments SET hidden_at = now(), hidden_reason = 'reports' WHERE id = p_id AND hidden_at IS NULL;
    END IF;
  END IF;
  RETURN true;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.report_teacher_room_item(text, uuid, text, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.report_teacher_room_item(text, uuid, text, text) TO authenticated, service_role;

-- Admin overview: use in the last N days, test accounts left out, plus the review queue size.
-- Called by /api/admin/teacher-room with the service role after verifyAdminAuth; hiding and
-- restoring are plain service-role updates in that route.
CREATE OR REPLACE FUNCTION public.admin_teacher_room_stats(p_days integer DEFAULT 30)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_since timestamptz := now() - make_interval(days => greatest(1, least(p_days, 365)));
  v_result jsonb;
BEGIN
  WITH real_users AS (
    SELECT id FROM profiles WHERE coalesce(is_test_account, false) = false AND coalesce(is_admin, false) = false
  )
  SELECT jsonb_build_object(
    'days', p_days,
    'posts', (SELECT count(*) FROM teacher_room_posts p JOIN real_users u ON u.id = p.author_id WHERE p.created_at >= v_since),
    'post_authors', (SELECT count(DISTINCT p.author_id) FROM teacher_room_posts p JOIN real_users u ON u.id = p.author_id WHERE p.created_at >= v_since),
    'comments', (SELECT count(*) FROM teacher_room_comments c JOIN real_users u ON u.id = c.author_id WHERE c.created_at >= v_since),
    'helpful', (SELECT count(*) FROM teacher_room_helpful h JOIN real_users u ON u.id = h.user_id WHERE h.created_at >= v_since),
    'saves', (SELECT count(*) FROM teacher_room_saves sv JOIN real_users u ON u.id = sv.user_id WHERE sv.created_at >= v_since),
    'builds', (SELECT count(*) FROM teacher_room_posts p JOIN real_users u ON u.id = p.author_id WHERE p.created_at >= v_since AND p.builds_on_id IS NOT NULL),
    'offered_for_blog', (SELECT count(*) FROM teacher_room_posts p WHERE p.share_publicly AND p.featured_at IS NULL AND p.hidden_at IS NULL),
    'featured', (SELECT count(*) FROM teacher_room_posts p WHERE p.featured_at IS NOT NULL AND p.hidden_at IS NULL),
    'active_teachers', (
      SELECT count(DISTINCT x.uid) FROM (
        SELECT author_id AS uid FROM teacher_room_posts WHERE created_at >= v_since
        UNION SELECT author_id FROM teacher_room_comments WHERE created_at >= v_since
        UNION SELECT user_id FROM teacher_room_helpful WHERE created_at >= v_since
        UNION SELECT user_id FROM teacher_room_saves WHERE created_at >= v_since
      ) x JOIN real_users u ON u.id = x.uid
    ),
    'hidden', (SELECT count(*) FROM teacher_room_posts WHERE hidden_at IS NOT NULL)
             + (SELECT count(*) FROM teacher_room_comments WHERE hidden_at IS NOT NULL),
    'reported_open', (
      SELECT count(DISTINCT (r.item_kind, r.item_id)) FROM teacher_room_reports r
      LEFT JOIN teacher_room_posts p ON r.item_kind = 'post' AND p.id = r.item_id
      LEFT JOIN teacher_room_comments c ON r.item_kind = 'comment' AND c.id = r.item_id
      WHERE coalesce(p.hidden_at, c.hidden_at) IS NULL AND coalesce(p.id, c.id) IS NOT NULL
    )
  ) INTO v_result;
  RETURN v_result;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.admin_teacher_room_stats(integer) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_teacher_room_stats(integer) TO service_role;
