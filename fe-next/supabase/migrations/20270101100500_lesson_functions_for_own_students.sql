-- Lesson mastery and lesson access answer only for the caller and for students of a
-- class the caller teaches. Server calls are unchanged.
SET LOCAL lock_timeout = '2s';

CREATE OR REPLACE FUNCTION public.can_read_student(p_student_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (auth.uid() IS NULL AND COALESCE(auth.role(), '') <> 'anon') OR auth.uid() = p_student_id OR public.is_teacher_of_student(p_student_id);
$$;
REVOKE ALL ON FUNCTION public.can_read_student(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.can_read_student(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.calculate_lesson_mastery(
    p_student_id UUID,
    p_lesson_id UUID
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_total_words INTEGER;
    v_words_mastered INTEGER;
    v_flashcard_accuracy NUMERIC;
    v_mastery_score NUMERIC;
BEGIN
    IF NOT public.can_read_student(p_student_id) THEN
        RETURN NULL;
    END IF;

    SELECT COUNT(*) INTO v_total_words
    FROM jsonb_array_elements(
        COALESCE(
            (SELECT words FROM vocabulary_lessons WHERE id = p_lesson_id),
            '[]'::jsonb
        )
    ) AS entry
    WHERE jsonb_typeof(entry) = 'object'
    AND btrim(COALESCE(entry->>'word', ''), E' \t\r\n') <> '';

    IF v_total_words = 0 THEN
        RETURN 'not_started';
    END IF;

    SELECT COUNT(DISTINCT lower(btrim(word, E' \t\r\n'))) INTO v_words_mastered
    FROM student_lesson_progress slp,
         LATERAL unnest(slp.words_mastered) AS word
    WHERE slp.student_id = p_student_id
    AND slp.lesson_id = p_lesson_id
    AND btrim(word, E' \t\r\n') <> '';

    SELECT
        CASE
            WHEN SUM(cards_reviewed) > 0
            THEN SUM(cards_correct)::NUMERIC / SUM(cards_reviewed)::NUMERIC
            ELSE 0
        END INTO v_flashcard_accuracy
    FROM practice_sessions
    WHERE student_id = p_student_id
    AND lesson_id = p_lesson_id
    AND practice_type = 'flashcard';

    v_mastery_score := (LEAST(v_words_mastered::NUMERIC / v_total_words::NUMERIC, 1) * 0.6) +
                       (COALESCE(v_flashcard_accuracy, 0) * 0.4);

    IF v_mastery_score >= 0.8 THEN
        RETURN 'mastered';
    ELSIF v_mastery_score >= 0.4 THEN
        RETURN 'practicing';
    ELSIF v_mastery_score > 0 THEN
        RETURN 'started';
    ELSE
        RETURN 'not_started';
    END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.has_lesson_access(p_lesson_id UUID, p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 FROM lesson_assignments la
        JOIN classroom_memberships cm ON cm.classroom_id = la.classroom_id
        WHERE la.lesson_id = p_lesson_id
        AND cm.student_id = p_user_id
    ) AND public.can_read_student(p_user_id);
$$;

-- A list leaves the library after three reports from registered accounts older than a day.
CREATE OR REPLACE FUNCTION public.flagged_vocabulary_lesson_ids()
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT r.lesson_id
    FROM lesson_reports r
    JOIN auth.users u ON u.id = r.reporter_id
   WHERE u.is_anonymous IS NOT TRUE
     AND u.created_at < now() - interval '1 day'
   GROUP BY r.lesson_id
  HAVING count(*) >= 3;
$$;

REVOKE ALL ON FUNCTION public.calculate_lesson_mastery(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.calculate_lesson_mastery(uuid, uuid) TO authenticated, service_role;
