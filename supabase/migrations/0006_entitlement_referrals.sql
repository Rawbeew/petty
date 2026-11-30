-- Petty — 0006 entitlement tier + referrals (service-role-verified referral, flat credit).
-- Apply after 0001–0005. Two tables: one standing code per referrer; one row per rewarded claim.
-- Clients may INSERT their own code and READ their own rows. Nothing else — redemption is claim-plan only.

-- (1) Paid-tier tracking on the profile: written ONLY by claim-plan / stripe-webhook.
alter table public.profiles
  add column if not exists plan_tier text not null default 'premium'
    check (plan_tier in ('premium', 'team', 'org')),
  add column if not exists referral_rewarded integer not null default 0 check (referral_rewarded >= 0);

-- (2) Referral codes: the minter's standing invite link. One per account.
create table if not exists public.referral_codes (
  code       text primary key check (char_length(code) between 12 and 48),
  referrer   uuid not null unique references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.referral_codes enable row level security;
create policy "codes: owner insert" on public.referral_codes for insert with check (auth.uid() = referrer);
create policy "codes: owner read"   on public.referral_codes for select using (auth.uid() = referrer);

-- (3) Referral claims: one row per REFERRED account that actually paid. claim-plan inserts.
-- Reward rule (enforced there, service role): referrer must be a paying Premium customer
-- (stripe_customer_id present), must not be the same person, ≤6 credits per rolling 12 months.
create table if not exists public.referral_claims (
  id          uuid primary key default gen_random_uuid(),
  code        text not null references public.referral_codes(code) on delete cascade,
  referrer    uuid not null references auth.users(id) on delete cascade,
  referred    uuid not null unique references auth.users(id) on delete cascade, /* one reward per paid account ever */
  rewarded    boolean not null default false,
  reward_usd  numeric(6,2) not null default 8.88,
  created_at  timestamptz not null default now(),
  rewarded_at timestamptz
);
alter table public.referral_claims enable row level security;
create policy "claims: owner read" on public.referral_claims for select using (auth.uid() = referrer);
-- Deliberately NO insert/update/delete policies — claims are service-role only.
create index if not exists claims_referrer_idx on public.referral_claims (referrer, created_at desc);
create index if not exists claims_code_idx on public.referral_claims (code);

comment on table public.referral_claims is
  'Flat verified referrals: friend pays Premium → referrer (paying Premium customer, not the same person) gets $8.88 credit applied to their Stripe customer balance. Cap 6 per rolling 12 months, enforced in claim-plan. The friend pays full price; there is no discount. Law stays free.';
