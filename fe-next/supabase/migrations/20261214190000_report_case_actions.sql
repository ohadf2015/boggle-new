-- Admin reports page: real actions on a reported player, each one undoable.
-- mute_pings: no rival pings until expires_at. contact_block: no pings, friend asks,
-- messages or challenges to other_player_id. suspend/ban now gate those same social sends.
-- report_ids ties an action to the reports it answered; meta holds e.g. the warning's notification id.
ALTER TABLE public.moderation_actions DROP CONSTRAINT IF EXISTS moderation_actions_action_type_check;
ALTER TABLE public.moderation_actions
  ADD CONSTRAINT moderation_actions_action_type_check
  CHECK (action_type IN ('ban', 'suspend', 'warn', 'unsuspend', 'note', 'mute_pings', 'contact_block'));

ALTER TABLE public.moderation_actions
  ADD COLUMN IF NOT EXISTS other_player_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS report_ids UUID[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS meta JSONB NOT NULL DEFAULT '{}'::jsonb;

-- Every rival ping, DM, friend ask and challenge reads the sender's active actions.
CREATE INDEX IF NOT EXISTS idx_moderation_active_target
  ON public.moderation_actions (target_player_id)
  WHERE is_active;
