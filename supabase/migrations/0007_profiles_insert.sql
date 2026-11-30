-- Petty — 0007 profiles insert policy.
-- Defect found in H2 dry-run: 0001 grants authenticated SELECT/UPDATE-own on profiles but NO insert.
-- Client-side ensureProfile (vault E2EE sync, first run for free accounts) therefore fails RLS and
-- sync can never bootstrap its row. Only paid claimants got a profile (claim-plan inserts service-role).
-- Additive fix; safe to apply after 0001–0006. Plan stays unwritable client-side:
-- the row can be created only for yourself and only with the default plan ('free').
create policy "profiles: insert own free row" on public.profiles
  for insert with check (auth.uid() = id and plan = 'free' and stripe_customer_id is null);
