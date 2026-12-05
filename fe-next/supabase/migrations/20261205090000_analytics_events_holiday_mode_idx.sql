-- Holiday rows are a sliver of analytics_events (449MB); without this the admin read takes ~8s.
-- CONCURRENTLY: one statement per file, so event inserts are never blocked.
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_analytics_events_holiday_mode
  ON public.analytics_events (event_type, created_at)
  WHERE (metadata->>'mode') LIKE 'holiday-%';
