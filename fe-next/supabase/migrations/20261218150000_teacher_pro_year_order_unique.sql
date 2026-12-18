-- One paid year order = one grant: Polar redelivers webhooks.
create unique index if not exists teacher_pro_grants_year_order_key
  on public.teacher_pro_grants (reason)
  where reason like 'polar_year:%';
