# Petty — deployment runbook (accounts · billing · gifts · referrals)

**Status: nothing in this document has been switched on.** The app ships dormant by design:
no env vars ⇒ no accounts UI, no entitlement, no dead checkout buttons. Following this runbook
is what makes the verified-only doctrine real in production. Do it in order; skipping steps
produces exactly the "checkout works but the plan never activates" failure the doctrine exists to prevent.

Internal docs are not in this repo; this file documents only what the public repo needs to run.

## 0. What exists already (public repo)
- `supabase/migrations/0001_init.sql` … `0006_entitlement_referrals.sql` — schema, RLS, verified-only writes.
- `supabase/functions/` — `claim-plan` (Stripe→profile entitlement + referral credit), `claim-gift` (gift claims), `stripe-webhook`, `daily-digest`.
- Client caches (`petty.plan`, gift trial, entitlement tier) are receipts written ONLY after server verification.

## 1. Supabase project
1. Create a Supabase project (free tier is fine to start).
2. Apply migrations **in order** with the SQL editor or `supabase db push`:
   `0001_init → 0002_matters → 0003_digest_optout → 0004_telemetry_counters → 0005_gifts → 0006_entitlement_referrals`.
   **0006 before `claim-plan` deploys or the plan grant 500s** (`profiles.plan_tier` is written there).
3. Verify RLS is on for `gifts`, `referral_codes`, `referral_claims`, `profiles` (own-row select/update; service-role only writes to claims).

## 2. Secrets (Supabase → Edge Functions → Secrets) — names only, never values in the repo
| Name | Used by | Value source |
|---|---|---|
| `SUPABASE_SERVICE_ROLE_KEY` | claim-plan, claim-gift, stripe-webhook, daily-digest | Supabase project settings |
| `STRIPE_SECRET_KEY` | claim-plan | Stripe dashboard (`sk_live_…`) |
| `STRIPE_WEBHOOK_SECRET` | stripe-webhook | Stripe → Webhooks signing secret |
| `PETTY_PRICE_TIERS` | claim-plan | JSON `{ "price_xxx": "premium" \| "team" \| "org", … }` mapping Stripe price IDs to tiers |
| `RESEND_API_KEY`, `DIGEST_FROM`, `APP_URL` | daily-digest | digest email (optional) |

`SUPABASE_URL` is injected by Supabase automatically. Do not put any of these in `.env`, `VITE_*`, or the client bundle.

## 3. Stripe
1. Products/prices (USD, one-time and recurring as published in the app):
   Premium $8.88/mo + $88.80/yr · Team $7.88/seat · 13 seats ($102.44/mo, $1,024.40/yr) · Org 24 seats (rate per owner sign-off, see business notes).
2. Payment Links for each; paste the `https://buy.stripe.com/…` URLs into `src/config/billing.ts` (`monthlyLink`, `annualLink`, `portalLink`, `teamMonthlyLink`, `teamAnnualLink`, `orgAnnualLink`, optional `supportOnceLink`). Empty ⇒ the button/surface never renders.
3. Success redirect for every link: `https://<your-domain>/?billing=household&session_id={CHECKOUT_SESSION_ID}` (Stripe substitutes the session id; the app only acts when both params are present, then scrubs them from the URL).
4. Add the price IDs and tier mapping to `PETTY_PRICE_TIERS`.
5. (Optional) webhook `checkout.session.completed` → `stripe-webhook` for redundancy; the claim-plan path is the primary, user-initiated verification.

## 4. Client env (hosting platform → env vars)
`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (public anon key — safe client-side). No other `VITE_*` secret exists anywhere in this codebase.

## 5. Deploy + verify — in this order, each verified before the next
1. `supabase functions deploy claim-gift claim-plan` (after 0005+0006 applied).
2. Test checkout with Stripe **test mode**: buy Premium → land on `/?session_id=…` → sign in with the checkout email → confirm `profiles.plan='household'`, `profiles.plan_tier='premium'`, trial/claim cache written, ReferralPanel mints a code.
3. Gift link: mint a Premium gift → open in a fresh signed-in account → confirm `claim-gift` returns 200, `profiles.plan_trial_until` set, second claim of the same link rejected.
4. Referral: mint code A from paying account → account B checks out with `?ref=A` → after B verifies, A's Stripe customer balance should show a −$8.88 invoice item; `referral_claims` row rewarded; a 7th within 12 months is cap-rejected; self-checkout grants nothing.
5. Flip Payment Links to live mode only after 2–4 pass.

## 6. Rollback
Set Payment Links back to `''` (surfaces disappear; free law unaffected) → profiles retain verified state harmlessly. Migrations are additive; do not drop tables live.

## 7. What never changes
The free law stays free. Entitlement is account-based, server-verified, and revocable only by verified Stripe events. No metering, no success fees, no app-store rails, no telemetry beyond the documented opt-in counters.
