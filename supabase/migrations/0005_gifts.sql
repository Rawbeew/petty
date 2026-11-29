-- Petty — 0005 gifts. Premium gifting: a Premium household gifts another account 7 days.
-- One claim per link. Claims run through claim-gift (service role) — clients can never
-- write claimed_* or plan_trial_until. Apply after 0001–0004.
create table if not exists public.gifts (
  token       text primary key check (char_length(token) between 20 and 64),
  created_by  uuid not null references auth.users(id) on delete cascade,
  days        integer not null default 7 check (days in (1,3,5,7,14,21,30,60,90,180)),
  tier        text    not null default 'premium' check (tier in ('premium', 'team', 'org')),
  created_at  timestamptz not null default now(),
  claimed_by  uuid references auth.users(id) on delete set null,
  claimed_at  timestamptz
);
comment on column public.gifts.tier is
  'Which borrowed tier the gifted trial carries. premium = Premium entitlement (only tier with live semantics today). team/org = locked at mint until subscription-tier entitlement is server-tracked (do not wire before then — three buttons that do one thing is theatre).';
comment on column public.gifts.days is
  'How long the gifted Premium lasts, chosen by the PREMIUM minter (never by the claimant). Fixed set owner-approved 2026-11-29: 1,3,5,7,14,21,30,60,90,180. Claim binds plan_trial_until = now() + days.';
alter table public.gifts enable row level security;
-- The MINTER can create and read their own mints. Nobody — not even their own device —
-- can flip claimed_* or delete rows; the claim path is the Edge Function only.
create policy "gifts: owner insert" on public.gifts for insert with check (auth.uid() = created_by);
create policy "gifts: owner read"   on public.gifts for select using (auth.uid() = created_by);
-- Deliberately NO update/delete policies.
create index if not exists gifts_created_idx on public.gifts (created_by, created_at desc);

alter table public.profiles
  add column if not exists plan_trial_until timestamptz,
  add column if not exists plan_trial_tier text;
comment on column public.profiles.plan_trial_until is
  'Verified gift grant — set ONLY by claim-gift (service role). Client reads it via RLS own-row. Gifting is not a discount and not a sale.';
comment on column public.profiles.plan_trial_tier is
  'Tier the gifted trial carries (premium today). Set ONLY by claim-gift; premium is the only tier with client-visible semantics until subscription tiering is live.';
