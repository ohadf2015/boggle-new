-- Exam trainer. Official scores and answers are personal data, and exam_items
-- holds the answer keys, so every table here is server only: row level security
-- on, no policy, no grant to a client role. Not part of supabase_realtime.

-- The question bank. One row per question, or per reading passage with its
-- questions. Filled by scripts/exams/import-bank.ts, never by a migration.
CREATE TABLE IF NOT EXISTS public.exam_items (
  id          text        PRIMARY KEY,
  exam        text        NOT NULL DEFAULT 'amirnet',
  payload     jsonb       NOT NULL,
  active      boolean     NOT NULL DEFAULT true,
  imported_at timestamptz NOT NULL DEFAULT now()
);

-- Versions of the measurement model. The newest active row is used; none = the
-- built-in starting assumptions.
CREATE TABLE IF NOT EXISTS public.exam_models (
  version       text        PRIMARY KEY,
  exam          text        NOT NULL DEFAULT 'amirnet',
  link          jsonb       NOT NULL,
  baseline_link jsonb       NOT NULL,
  difficulties  jsonb       NOT NULL DEFAULT '{}'::jsonb,
  active        boolean     NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.exam_sessions (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id    uuid        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  exam         text        NOT NULL DEFAULT 'amirnet',
  kind         text        NOT NULL CHECK (kind IN ('adaptive', 'fixed')),
  state        jsonb       NOT NULL,
  -- Counts writes, so two tabs cannot both hand in the same section.
  revision     integer     NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now(),
  finished_at  timestamptz,
  abandoned_at timestamptz
);
CREATE INDEX IF NOT EXISTS exam_sessions_player_idx ON public.exam_sessions (player_id, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS exam_sessions_one_open
  ON public.exam_sessions (player_id, exam) WHERE finished_at IS NULL AND abandoned_at IS NULL;
-- The fixed test measures only the first time.
CREATE UNIQUE INDEX IF NOT EXISTS exam_sessions_fixed_once
  ON public.exam_sessions (player_id, exam) WHERE kind = 'fixed';

-- What we predicted, as it stood when the exam ended. Never edited.
CREATE TABLE IF NOT EXISTS public.exam_predictions (
  session_id    uuid        PRIMARY KEY REFERENCES public.exam_sessions(id) ON DELETE CASCADE,
  player_id     uuid        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  exam          text        NOT NULL DEFAULT 'amirnet',
  kind          text        NOT NULL CHECK (kind IN ('adaptive', 'fixed')),
  model_version text        NOT NULL,
  point         smallint    NOT NULL,
  low           smallint    NOT NULL,
  high          smallint    NOT NULL,
  theta         real        NOT NULL,
  theta_sd      real        NOT NULL,
  correct       smallint    NOT NULL,
  total         smallint    NOT NULL,
  baseline      smallint,
  countable     boolean     NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT exam_predictions_range CHECK (low <= point AND point <= high AND low >= 50 AND high <= 150)
);
CREATE INDEX IF NOT EXISTS exam_predictions_player_idx ON public.exam_predictions (player_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.exam_answers (
  id          bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  player_id   uuid        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  exam        text        NOT NULL DEFAULT 'amirnet',
  session_id  uuid        REFERENCES public.exam_sessions(id) ON DELETE CASCADE,
  item_id     text        NOT NULL,
  correct     boolean     NOT NULL,
  answered_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS exam_answers_player_idx ON public.exam_answers (player_id, answered_at DESC);
CREATE INDEX IF NOT EXISTS exam_answers_item_idx ON public.exam_answers (item_id);

-- Spaced repetition for exam practice: same rules as word_review_state, which
-- is keyed by class lesson and so has no place for these.
CREATE TABLE IF NOT EXISTS public.exam_review_state (
  player_id         uuid     NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  exam              text     NOT NULL DEFAULT 'amirnet',
  memory_key        text     NOT NULL,
  ease_factor       numeric(4,2) NOT NULL,
  interval          integer  NOT NULL,
  repetitions       integer  NOT NULL,
  next_review_date  date     NOT NULL,
  last_review_date  date     NOT NULL,
  correct_days      integer  NOT NULL DEFAULT 0,
  last_correct_date date,
  best_gap_days     integer  NOT NULL DEFAULT 0,
  strength          text     NOT NULL CHECK (strength IN ('sprout', 'plant', 'flower', 'gold')),
  PRIMARY KEY (player_id, exam, memory_key)
);

-- Official scores students report. Personal data.
CREATE TABLE IF NOT EXISTS public.exam_official_scores (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id   uuid        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  exam        text        NOT NULL DEFAULT 'amirnet',
  exam_date   date        NOT NULL,
  score       smallint    NOT NULL CHECK (score BETWEEN 50 AND 150),
  -- The student agreed that the score is used to check and improve predictions.
  consent     boolean     NOT NULL CHECK (consent),
  -- Locked away: used only to grade predictions, never to tune them. Set below.
  holdout     boolean     NOT NULL DEFAULT false,
  reported_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT exam_official_scores_once UNIQUE (player_id, exam, exam_date)
);

-- A student is in the locked-away part or not, whatever they report and however
-- often, and nobody can choose or change it.
CREATE OR REPLACE FUNCTION public.exam_score_set_holdout()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.holdout := (('x' || substr(md5(NEW.player_id::text || ':exam-holdout-1'), 1, 7))::bit(28)::integer % 100) < 40;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS exam_score_set_holdout ON public.exam_official_scores;
CREATE TRIGGER exam_score_set_holdout BEFORE INSERT OR UPDATE ON public.exam_official_scores
  FOR EACH ROW EXECUTE FUNCTION public.exam_score_set_holdout();

CREATE OR REPLACE FUNCTION public.exam_prediction_is_final()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION 'exam predictions are never edited';
END;
$$;
DROP TRIGGER IF EXISTS exam_prediction_is_final ON public.exam_predictions;
CREATE TRIGGER exam_prediction_is_final BEFORE UPDATE ON public.exam_predictions
  FOR EACH ROW EXECUTE FUNCTION public.exam_prediction_is_final();

-- A paid exam pass. A product of its own: it never touches subscriptions or
-- Teacher Pro. Empty while POLAR_EXAM_PASS_PRODUCT_ID is not set.
CREATE TABLE IF NOT EXISTS public.exam_passes (
  order_id    text        PRIMARY KEY,
  player_id   uuid        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  exam        text        NOT NULL DEFAULT 'amirnet',
  starts_at   timestamptz NOT NULL DEFAULT now(),
  expires_at  timestamptz NOT NULL,
  refunded_at timestamptz
);
CREATE INDEX IF NOT EXISTS exam_passes_player_idx ON public.exam_passes (player_id, expires_at DESC);

ALTER TABLE public.exam_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_review_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_official_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_passes ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  v_table text;
BEGIN
  FOREACH v_table IN ARRAY ARRAY['exam_items', 'exam_models', 'exam_sessions', 'exam_predictions', 'exam_answers',
                                 'exam_review_state', 'exam_official_scores', 'exam_passes'] LOOP
    EXECUTE format('REVOKE ALL ON public.%I FROM PUBLIC, anon, authenticated', v_table);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', v_table);
  END LOOP;
END $$;
REVOKE ALL ON SEQUENCE public.exam_answers_id_seq FROM PUBLIC, anon, authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.exam_answers_id_seq TO service_role;
REVOKE ALL ON FUNCTION public.exam_score_set_holdout() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.exam_prediction_is_final() FROM PUBLIC, anon, authenticated;
