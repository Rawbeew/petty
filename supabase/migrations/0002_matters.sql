-- Petty — 0002 matters: E2EE envelopes for tracked complaints (routing date = expected follow-up).
-- Same trust model as 0001: ciphertext only + minimal plaintext routing date (disclosed in Terms).
-- The service role is the ONLY writer path outside the owner; RLS scopes rows to auth.uid().

create table public.matter_entries (
  id text primary key,                  -- client-generated id (same as local)
  user_id uuid not null references public.profiles(id) on delete cascade,
  device_id text not null default 'default',
  follow_up_date date not null,         -- PLAINTEXT routing date (expected follow-up, else creation date)
  body text not null,                   -- JSON envelope {"v":1,"iv":"<b64>","ct":"<b64>"} (AES-256-GCM)
  updated_at timestamptz not null default now()
);
alter table public.matter_entries enable row level security;
create policy "matters: owner rw" on public.matter_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index matter_followup_idx on public.matter_entries (follow_up_date);
