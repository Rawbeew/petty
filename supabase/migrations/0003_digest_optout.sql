-- Petty — 0003 digest opt-out. README/Terms call the daily digest "optional";
-- this makes that literally true. Default false (digest on for syncers with near-due
-- deadlines) until an account-settings UI lands; service role flips the flag.

alter table public.profiles
  add column if not exists digest_opt_out boolean not null default false;
