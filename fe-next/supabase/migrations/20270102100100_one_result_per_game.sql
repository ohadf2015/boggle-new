-- One game is stored once, also when it is sent twice at the same moment.
SET LOCAL lock_timeout = '2s';

-- Older Quick Play rounds may repeat a board and stay as they are.
CREATE UNIQUE INDEX IF NOT EXISTS quick_play_results_one_per_board
  ON public.quick_play_results (user_id, mode, seed)
  WHERE created_at >= '2027-01-03 00:00:00+00';

-- Older pages send no submissionId; those rows are not compared.
CREATE UNIQUE INDEX IF NOT EXISTS drill_sessions_one_per_submission
  ON public.drill_sessions (user_id, drill_type, (extra_data->>'submissionId'))
  WHERE extra_data->>'submissionId' <> '';
