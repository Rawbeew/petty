-- Petty — 0006 entitlement tier (slimmed 2026-12-01).
-- The gift/referral lane was retired by owner decision (2026-12-01); this migration now
-- carries ONLY what claim-plan needs: the paid-tier column on the profile.
-- Written ONLY by claim-plan / stripe-webhook (service role); clients never write it.
alter table public.profiles
  add column if not exists plan_tier text not null default 'premium'
    check (plan_tier in ('premium', 'team', 'org'));
