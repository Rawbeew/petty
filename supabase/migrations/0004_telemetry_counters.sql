-- 0004_telemetry_counters.sql — OPT-IN, content-free counters only (day × event × count).
-- No per-user rows, no identity column, no readable content. RLS everywhere; only bump.
-- Apply after 0001–0003. Then redeploy functions and set VITE_SUPABASE_URL/ANON_KEY to see it live.
create table if not exists public.telemetry_counters (
  day    date   not null,
  event  text   not null check (event in ('app_open','view_radar','view_guard','view_recover','view_vault','clockwatch_add','letter_downloaded','claim_pack_downloaded','matter_started')),
  count  bigint not null check (count >= 0),
  primary key (day, event)
);
alter table public.telemetry_counters enable row level security;
-- deliberately NO policies: nobody reads or writes rows directly, not even anon.
create or replace function public.bump_telemetry(p_day date, p_event text, p_amount bigint)
returns void language sql security definer set search_path = public as $$
  insert into public.telemetry_counters (day, event, count)
  values (p_day, p_event, p_amount)
  on conflict (day, event) do update set count = telemetry_counters.count + excluded.count;
$$;
revoke all on function public.bump_telemetry(date, text, bigint) from public;
grant execute on function public.bump_telemetry(date, text, bigint) to anon, authenticated;
comment on table public.telemetry_counters is 'Opt-in aggregate counters (day × event). No ids, no content. Owner-auditable via service role only.';
