# Petty — deployment runbook (accounts · billing)

**Status: nothing in this document has been switched on.** The app ships dormant by design:
no env vars ⇒ no accounts UI, no entitlement, no dead checkout buttons. Following this runbook
is what makes the verified-only doctrine real in production. Do it in order; skipping steps
produces exactly the "checkout works but the plan never activates" failure the doctrine exists to prevent.

Internal docs are not in this repo; this file documents only what the public repo needs to run.

## 0. What exists already (public repo)
- `supabase/migrations/0001_init.sql`, `0002_matters.sql`, `0003_digest_optout.sql`, `0004_telemetry_counters.sql`, `0007_profiles_insert.sql` — schema, RLS, verified-only writes. (`0005_gifts.sql` / `0006_entitlement_referrals.sql` were **retired by owner decision 2026-12-01** along with the whole gift/referral lane; fresh deploys never create those tables. If a project applied them before the retirement, drop the three dead tables (`gifts`, `referral_codes`, `referral_claims`) at leisure — nothing references them.)
- `supabase/functions/` — `claim-plan` (Stripe→profile entitlement), `stripe-webhook`, `daily-digest`.
- Client caches (`petty.plan`, entitlement tier) are receipts written ONLY after server verification.

## 1. Supabase project
1. Create a Supabase project (free tier is fine to start).
2. Apply migrations **in order** with the SQL editor or `supabase db push`:
   `0001_init → 0002_matters → 0003_digest_optout → 0004_telemetry_counters → 0007_profiles_insert`.
   **0007 fixes a launch-blocking defect found in dry-run**: no INSERT policy on `profiles` — vault sync could never bootstrap free accounts.
   **0006_entitlement_tier.sql** carries only the `profiles.plan_tier` column claim-plan writes (the gift/referral tables were retired 2026-12-01). **0006 before `claim-plan` deploys or the plan grant 500s.**
3. Verify RLS is on for `profiles` (own-row select; service-role only writes to plan fields) and `matter_entries` / `clockwatch_entries` / `pantry_items` (own-row everything).

## 2. Secrets (Supabase → Edge Functions → Secrets) — names only, never values in the repo
| Name | Used by | Value source |
|---|---|---|
| `SUPABASE_SERVICE_ROLE_KEY` | claim-plan, stripe-webhook, daily-digest | Supabase project settings |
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
1. `supabase functions deploy claim-plan` (after migrations applied).
2. Test checkout with Stripe **test mode**: buy Premium → land on `/?session_id=…` → sign in with the checkout email → confirm `profiles.plan='household'`, `profiles.plan_tier='premium'`, plan cache written.
2. (Retired) Gift and referral lanes no longer exist — see the retirement note above.
3. Flip Payment Links to live mode only after step 2 passes.

## 6. Rollback
Set Payment Links back to `''` (surfaces disappear; free law unaffected) → profiles retain verified state harmlessly. Migrations are additive; do not drop tables live.

## 7. What never changes
The free law stays free. Entitlement is account-based, server-verified, and revocable only by verified Stripe events. No metering, no success fees, no app-store rails, no telemetry beyond the documented opt-in counters.

## 8. Optional: the edge coach lane (free tier, off by default)

Petty ships a deterministic Tier 0 coach ("Why this answer — 20 seconds"). An OPTIONAL opt-in lane re-tells
it in softer words via Cloudflare Workers AI's free allocation. It is invisible until ALL of the following are true:

1. `wrangler kv namespace create COACH_CACHE` → paste the id into `workers/coach/wrangler.toml`.
2. `npx wrangler deploy -c workers/coach/wrangler.toml` (owner's Cloudflare account; never an agent's).
   OR: copy `workers/coach/index.ts` to a Pages project as `/functions/api/coach.ts` for same-origin `/api/coach` (recommended — no CORS, CSP `'self'` already covers it).
3. Build with `VITE_COACH_EDGE=1` (Pages → Settings → Environment variables, or `.env` at build time).

Until step 3, no button renders and no request is made — verified-only doctrine, same as billing.
Privacy: only the engine's structured fields (mode/delay/band/amount/distance) ever leave the device. No free text,
no identifiers. Failures (quota, outage) degrade to the Tier 0 coach automatically; nothing is stored beyond the
generic generation cache (`gen:*` keys) and per-IP daily counters (`ip:*` keys), both TTL'd in KV.

### Scaling past the free tier (no fear, no code changes)
- **The 30/day per-IP cap is a $0 abuse guard, not a business constraint** — `PETTY_DAILY_CAP` (wrangler `[vars]`) raises it at deploy, up to 100,000, without a code change.
- **Artifact-first**: the Firecrawl-pattern corpus (`ai-briefings.json`) means the overwhelming majority of "re-tellings" are precomputed — live model calls are the exception.
- **Cache collapses repeats**: `gen:*` keys in KV (45-day TTL) make identical questions free — forever.
- **Provider chain**: `PROVIDER=cf` (default) → `PROVIDER=hf` + `HF_TOKEN` secret (fail-over is automatic: hf failure degrades to cf, cf failure degrades to Tier 0). Switching providers is a `wrangler.toml` edit, nothing else. **There is no keyless, production-respectable Hugging Face API** — anyone selling that is selling vapour: HF requires at least a free token (own quota/ToS, cold starts), inference endpoints are paid, public Spaces mean a stranger's servers read your users' case text. The keyless endgame is on-device (Tier 2), which is why the architecture points there.
- **Free text over the wire is possible but OFF**: enabling it requires (a) explicit per-session consent copy, (b) a redaction pass, (c) a label in the UI ("this text goes to the edge — not private like the rest of Petty") and (d) owner sign-off. Never enable it silently; the on-device lane (Tier 2) is the privacy-correct way to free text.
- **Cost curve**: free tier ($0) → Workers Paid (~$5/mo, limits largely lift) → per-request fractions of a cent beyond that, with KV cache absorbing repeats. There is no scale cliff.
- GitHub Actions (public repo): unlimited CI minutes (push/PR gate + nightly corpus validation + Pages deploy), free Dependabot, free CodeQL security scanning.


Related analyst tool: `scripts/webcrawl.py` — robots-respecting search+fetch → markdown/JSON (Google CSE / Brave keys, keyless Wikipedia full-text fallback). Discovery only.

## §9 — Nightly artifact freshness cron (the Firecrawl pattern, on the Altare box)
`scripts/refresh_briefings.py` re-fetches the authoritative public pages in
`scripts/briefings-sources.json` (7 keyless-live today; 8 more auto-enable when `FIRECRAWL_API_KEY` is set —
EUR-Lex/DOT/MoneySmart-class pages sit behind JS/anti-bot challenges and are pinned only via Firecrawl).
It never writes legal prose: output is a freshness manifest + 2,800-char excerpts + sha256 pins
(pin scope: first 8 KiB of normalized text — registry pages churn their tails nightly)
(`scripts/briefings.sha256.json`, committed) for downstream brief refreshes with human sign-off.

Suggested crontab on the Altare server (creates alert only on drift):
```
23 5 * * *  cd /home/petty/app && FIRECRAWL_API_KEY=<key> python3 scripts/refresh_briefings.py --write >> /var/log/petty-briefings.log 2>&1; rc=$?; [ $rc -ge 2 ] && echo "petty briefings drift/gap (rc=$rc)" | mail -s "Petty briefing drift" ops@yourdomain || true
```
Optional upload: `rclone copy artifacts/ai-briefings.json r2:petty-artifacts/ --checksum` after each run.

Known behavior: several registry pages churn bytes nightly (verified empirically, 2026-11-30:
mylostaccount/nationalrail/railombudsman full-page hashes changed between same-day fetches; head-8KiB pins were
stable 3/4). `ng_ncc` is flagged `volatile` — its drift prints WARN and can never trip exit 2 by itself. Any page
found flapping head-pins belongs in the Firecrawl path or gets its own `volatile` flag. All drift verdicts require a human before statute text or brief prose changes — that is
LawFree doctrine, not an inconvenience. With no key set, those 8 sources are SKIPped cleanly (not pinned, never silent).
