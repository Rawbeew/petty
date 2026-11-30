# Petty — lawful revenge, delivered

> Legal pettiness to the core. Petty is a free, static web app that helps ordinary people exercise small, statute-backed rights — baggage and fee refunds, tenant deposits, unpaid wages, unclaimed property, recalls — using **published, public, attributed sources only**.

**Status:** v2.14.0 · worldwide compliant complaint desk live · repo is public · single-maintainer
**Doctrine:** citation or silence · no LLM in the compliance path · flat fees or free · information, not legal advice · you always send the letter yourself · nothing public, ever (no reviews, no shaming)

## The honesty contract

1. **Citation or silence.** Every figure, verdict and alert traces to a linked, dated, attributed public source or to a statute in this repo. If we can't link it, we don't show it.
2. **Failure states are designed.** Loading · live · unreachable · empty — four states, all rendered with intent. Unreachable is *named*, never papered over.
3. **The device is the vault.** Pantry ledger, evidence photos, case file, Clockwatch reminders — on-device IndexedDB/localStorage. Nothing leaves without your say-so: the only things that can leave are plan state and — if you opt in to vault sync — end-to-end-encrypted pantry/Clockwatch items. Photos never leave, by design. Clearing site data erases the vault.
4. **Deterministic engines.** Statutes are pure functions (`src/statutes.ts`, `src/lib/packets.ts`) — no AI, no guessing, no “probably”. SDR rates and fee tables carry `verifiedAt` stamps; verify against the primary source before filing.
5. **Not a lawyer.** Information, not advice; not affiliated with any agency; flat subscription or free; no success fees, ever.

## Quickstart

```bash
npm ci            # Node 20+
npm run dev       # local dev server
npm run gate      # lint + statutes/packets/complaints/courtlistener/reminders tests + tsc + production build
npm run build     # production build (static SPA, no server needed)
```

## What's inside

| Surface | Owns |
|---|---|
| **Side-Eye** (Radar) | Live agency signals — recalls, weather hazards, public data. Every merged signal passes the **eligibility gate** (`src/lib/pipeline.ts`): no https source, parseable date and known confidence class → dropped and counted, never rendered |
| **Receipts** (Guard) | Recall scanner (openFDA + FSA) · docket watchdog (CourtListener, token or deep-link) · **The Pantry** (household goods ledger, on-device — with optional best-by/expiry watch wired to the Clockwatch) · Label Lies (food fraud) |
| **Comeuppance** (Recover) | Deterministic engines: EU261/DOT/Montreal/APPR baggage · **Delay & Disruption desk** (EU rail/coach/ferry fixed compensation — Reg. (EU) 2021/782 & 181/2011 & 1177/2010 Art. 19 · UK Delay Repay — NRCoT scheme, not statute · US/CA/AU honest gap cards e.g. ACL ss. 60/62/267(4)) — demand letters + NEB/Ombudsman routing · tenant deposit (NY/CA/TX/FL/IL) · unpaid wages (FLSA § 216(b) + NY/CA layers) · US settlement watchlist · **Clockwatch** (on-device deadline reminders) · **Complaint Desk** (9 lanes, 50 states + DC AG routing, audited) · **quiet pings** opt-in (≤2/week, quiet hours, default OFF) · win-moment upsell (shown once, dismissible, suppresses itself) |
| **The Black Book** (Vault) | 46-row regulator registry with audited statuses (WIRED/PORTAL/BOT-WALLED/UNVERIFIABLE) + tariff docket watch (importers only) · Premium panel with USD-peg reference FX (open.er-api.com, 24h cache, dated static fallback — never invented) + Nigeria NFEM line · QuietPings panel · Pass-it-on flywheel · Bring-a-believer referral panel (verified $8.88 Stripe-balance credit, 6 per rolling 12 months — server-enforced, dormant until billing is live) |

The chain is the product: **Scanner → Pantry → case file → Complaint Desk** — one tap apart, one on-device narrative, zero network hops.

## The signal pipeline (architecture)

```
retrieve  live.ts (openFDA · CPSC · NWS · FSA · WHO · CourtListener)
   ↓
ELIGIBILITY GATE  lib/pipeline.ts — citation or silence as a stage,
                   not a promise: drop + count what fails
   ↓
RANK (UI only)    severity/freshness ordering — legal verdicts are
                   never ranked, packets are pure statute functions
   ↓
ACT               letter / claim packet / complaint — always yours to send
```

Eligibility is never a function of prominence: a critical severity cannot outrank a missing source. GuardView’s recall scanner shows verbatim agency records only; the Radar’s merged feed shows live API signals that name their source.

## Repo map

```
src/
  config/billing.ts   # flat-plan config — links, prices, verified-claim entitlement
  statutes.ts        # baggage engines — deterministic; SDR_VERIFIED_AT stamp
  lib/               # engines & infra: packets, complaints (router + letters), courtlistener,
                     # household (IndexedDB), reminders (Clockwatch), caseFile, safeStorage, print
  components/        # views + cards (one job per screen)
  data/              # registries: packets (statutes, settlements), states (50+DC AG portals, audited), packs
scripts/             # tests (tsx, run in gate) + verify_links.py (registry audit) + ingest_recalls.py (cron)
reports/             # paper trail: link-audit, settlements-audit, ag-audit (dated)
Strategy & audits    # Moats, monetization, pricing doctrine, link/moat audits and internal walkthroughs are owner notes — intentionally not in this repository.
.github/workflows/   # ci.yml (gate on every push) + link-audit.yml (weekly, report-only)
```

## Scripts

| Command | What it does |
|---|---|
| `npm run gate` | The full gauntlet: `eslint --max-warnings=0` + six tsx assertion suites + `tsc -b` + `vite build` |
| `npm run test` | Engines only (no lint, no build) |
| `python3 scripts/verify_links.py` | Re-audits every registry URL; writes `reports/link-audit-<date>.md`; **exits 0 always** (audit, not gate) |

## Honesty infrastructure

- Every external link in the registry carries a dated audit (`reports/link-audit-2026-11-26.md`, `reports/ag-audit-2026-11-26.md`). Bot-walled sites are linked *labeled*; unreachable sites are named, dated, **not linked**.
- Settlement watchlist entries are fetch-verified before they ship and render **EXPIRED** after their deadline.
- Letters are templates with your facts — statute citations are real, remedies are real, outcomes are never promised.

## Not built yet / honestly labeled

AU recall & safety data has no machine-readable open dataset — AU is portal framing, honestly labeled; CA ships a weekly CI-built snapshot of Health Canada’s open data (verbatim, attributed, dated). One maintainer — the CI gate is a floor, not a guarantee. **True server-sent push ships when a push service is connected** (the service-worker handler is wired; pings today are composed on-device and are opt-in with a hard budget). **Geolocation is asked by force on first visit** (browser prompt, one ask — denial is honored forever and the desk falls back to language-region): one lookup, coordinates transit to OpenStreetMap Nominatim and are never stored; the nav button re-detects manually. There is no forced read — only the browser's permission prompt, and no way around it. Checkout opens only when Stripe links exist — until then the app says so rather than charging.

## Telemetry — opt-in, content-free
Petty ships with **zero telemetry by default**. The one exception is the owner-requested, inspectable counter module (`src/lib/telemetry.ts`, migration `0004_telemetry_counters.sql`): day + whitelisted event name + count, nothing else — never content, never ids, never URLs. It sends nothing anywhere until you flip the toggle in Vault → Privacy & Telemetry **and** a sink is configured (your own Supabase project, counts-only table). Richer analytics are out of doctrine; PRs that add ambient capture will be closed unread.

## Billing — “Premium” ($8.88/seat/mo · Team $102.44/mo · Org: contact-only, no public price)
> Diversified revenue beyond household subscription (Cloudflare model — free = distribution, flat bands for teams/orgs, grants, patronage) — strategy is owner-internal, not published here.

The free law stays free: statute engines never paywalled; statute-clock imports (deposit / complaint) never capped. Free manual Clockwatch = 5 open clocks; unlimited with the plan. Entitlement activates **only** after a server-verified claim (checkout → sign-in with the checkout email → Stripe confirms via claim-plan → this device caches it). Without accounts configured, no entitlement unlocks anywhere — there is no self-reported path. Law is never behind the sign-in door. This build ships with checkout **disabled** (honest “not charging yet” panel) until the Stripe links exist.

To open billing (≈20 min, one time):

1. Create a Stripe account → **Products**: “Petty Premium — Monthly” $8.88 USD recurring · “Petty Premium — Annual” $88.80 USD recurring (2 months free). Team (12 seats + owner @ $7.88/seat = $102.44/mo · $1,024.40/yr, 2 months free · pricing inversion — cheaper than 13 Premium accounts by design) Org has **no published price** (owner, 2026-11-30: held — custom flat engagement, contact-only lane; never per-seat metering). Team stays dormant until its links are pasted into `src/config/billing.ts`.
2. Create a **Payment Link** for each. Set each link’s post-payment redirect to `https://<your-domain>/?billing=household&session_id={CHECKOUT_SESSION_ID}` — the app then asks the `claim-plan` Edge Function to bind the paid session to the signed-in account (Stripe Checkout email must match the account email).
3. Enable the **Customer Portal** (manage/cancel self-serve) and copy its login URL.
4. Paste the three URLs into `src/config/billing.ts` (`monthlyLink`, `annualLink`, `portalLink`), commit, deploy.

Until then nothing charges and no dead checkout buttons render. Clearing browser data reverts the device to the free tier — users re-enter via the portal link; Stripe handles renewals, dunning and cancellation. Founding price is locked for members forever (by copy, not by code — the rate lives in Stripe).

**No app stores — ever.** Petty ships as web + installable PWA direct from this repo. No App Store / Play distribution, no in-app purchase, no commission (owner directive 2026-11-29). Stripe Payment Links are the only checkout rails — a browser-native desk, not a storefront cut.

**Gifting.** A Premium household can mint gift links (Vault → “Give Premium”): the minter picks 1–180 days (1/3/5/7/14/21/30/60/90/180) and the tier — minting is bounded by the plan the minter’s profile carries (`plan_tier`, written by claim-plan at verified checkout): Premium mints Premium; Team and Org mint once the minter holds them; the invitee claims one claim per link for exactly that duration and tier. Claims are verified server-side (claim-gift) bound to a signed-in account; without accounts + billing live, gifts are recorded and say “activates when accounts go live” — no local-only unlock exists anywhere in this product.

**Referrals.** A paying member can share a personal referral link (Vault → “Bring a believer”). The friend pays the full founding price — no discount, ever. When the friend’s checkout verifies server-side, the referrer receives $8.88 of credit on their Stripe customer balance — capped at 6 credits per rolling 12 months, one credit per paid account ever, never for your own checkout, and only while the referrer is themselves paying. Enforced by claim-plan (service key), never by the client; misuse grants nothing and never blocks the friend’s plan. The law stays free for both of you, always.

## Accounts (optional) — magic link + E2EE sync
> Edge-side design (topology, RLS matrix, deploy order, failure modes) is owner-internal; the security-relevant facts live beside the functions in `supabase/`.

Dormant unless configured: with no `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`, zero account code runs and no sign-in button renders. **The law never requires an account.**

What an account is for: (1) verified Premium billing (Stripe webhook → `profiles.plan`), (2) Team seats — flat, unmetered, no seat tracking (no quantity is ever enforced or tallied); Org — a custom flat engagement per deal (contact-only), (3) optional **E2EE vault sync** of Clockwatch deadlines, pantry items and tracked complaints (matters) — AES-256-GCM envelopes, key derived from your passphrase via PBKDF2-250k, never transmitted, (4) optional daily digest email — content-free by design ("a deadline exists on <date>"; the server cannot read your titles).

Setup (≈45 min, $0 at launch):

1. **Supabase**: create project → SQL editor → run `supabase/migrations/0001_init.sql` → `0002_matters.sql` → `0003_digest_optout.sql` → Authentication → URL Config: add your domain + `http://localhost:5173`; disable "Confirm email" flow mismatch, enable email OTP.
2. **Migrations**: run `supabase/migrations/0001_init.sql` **and `0002_matters.sql`** (matters = complaint-tracker envelopes; without it, sync skips matters with a clear error).
3. **Resend**: create account → verify a domain (or use the test sender) → SMTP Settings in Supabase → paste Resend SMTP host/key; raise auth rate limit; sender must pass SPF/DKIM.
3. **Stripe**: existing payment links from README § Billing — success URLs as above (with `session_id`). Deploy the two Edge Functions: `supabase functions deploy claim-plan stripe-webhook` · `supabase secrets set STRIPE_SECRET_KEY=… STRIPE_WEBHOOK_SECRET=… SUPABASE_SERVICE_ROLE_KEY=…`. Webhook keeps lifecycle honest: Developers → Webhooks → `https://<project>.supabase.co/functions/v1/stripe-webhook`, event `customer.subscription.*`, copy signing secret. First sign-in after checkout auto-claims; the webhook flips plan on renewal/cancel/downgrade.
4. **Edge Functions** (Deno): `supabase functions deploy claim-plan stripe-webhook daily-digest` · `supabase secrets set STRIPE_SECRET_KEY=… STRIPE_WEBHOOK_SECRET=… RESEND_API_KEY=… DIGEST_FROM='Petty <hello@yourdomain>' APP_URL='https://<your-domain>/'` · Dashboard → Edge Functions → daily-digest schedule `0 7 * * *`. Migrations run in order: `0001_init.sql` → `0002_matters.sql` → `0003_digest_optout.sql` (digest respects `digest_opt_out`) → `0004_telemetry_counters.sql` (opt-in counters only). The deploy/RLS runbook is owner-internal.
5. **Env**: Cloudflare Pages (or Netlify) → `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`; redeploy.

Honesty contract delta: email address + plan row + subscription metadata exist on Supabase/Stripe; encrypted envelopes + routing dates exist for synced collections; everything else stays on-device. Terms § Accounts states this verbatim in-app.

Known limits (disclosed, not hidden): local deletes don't propagate (tombstones = v2); wrong passphrase skips rows, reported as “skipped N”; free Supabase projects pause after a week idle (Pro $25/mo when real users arrive); Stripe webhook maps subscriptions via `stripe_customer_id` (set at checkout — put `email` in Payment Link metadata for first-event linking).

## License & repo policy

Licensed **Apache-2.0** — see `LICENSE`. Public repo, issues **open**: scrutiny is a feature. Please quote the “verified” date next to any figure you challenge; statute text and settlement windows change. Success-fee forks are expected and are precisely why the moat is audits, not secrecy.

## Not legal, financial, or medical advice

Petty is an information tool. Statutes simplified for triage; verify against current primary sources before filing or acting. You are responsible for what you file. See `pettymanifesto.md` for why it exists.
