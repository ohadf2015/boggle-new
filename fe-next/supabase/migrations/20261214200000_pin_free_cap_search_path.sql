-- Resolve Supabase advisor function_search_path_mutable without changing behavior.
-- This SQL function only calls PostgreSQL built-ins, so restricting name
-- resolution to pg_catalog preserves its predicate and prevents search-path
-- hijacking if it is called from a more privileged context in the future.
alter function public.free_cap_seat_counts(boolean, boolean, timestamptz, timestamptz)
  set search_path = pg_catalog;
