# Petty — Edge architecture (Supabase)
2026-11-29 · covers `supabase/` as shipped in v2.8.0 · single source of truth alongside README § Accounts/Billing

## Posture, in one paragraph
There is no app server you operate. The Petty *edge* is: **Postgres (Supabase) with row-level security on every table** + **4 Deno Edge Functions**. The service-role key is the ONLY writer of plan/salt fields and exists only inside those functions and the Stripe webhook. User traffic reaches the database either directly (PostgREST with the user's JWT; RLS scopes every row) or through a function (JWT or Stripe signature verified inside). No LLM call exists anywhere on the edge — ever. The server stores **no readable complaint content, no photos, no vault titles**: only AES-256-GCM envelopes, one routing date per synced item, and auth/billing rows (email, plan, Stripe customer id). If that sentence is false anywhere, treat it as a defect.

## Topology
```
                        ┌──────────────┐   magic link    ┌────────────────┐
                        │  Resend SMTP │◀────────────────│ Supabase Auth  │
                        └──────────────┘  (user's inbox) └───────┬────────┘
                                                                 │ JWT (PKCE-ish)
 Browser app (Petty) ◀─── anon key + user JWT, RLS ──────────────┤
        │                                                        │
        │  POST /functions/v1/claim-plan  (after checkout)       │
        ▼                                                        │
 ┌─────────────────┐   Stripe REST (secret key)   ┌─────────────▼──────────────┐
 │ claim-plan      │──────────────────────────────│ Postgres (RLS everywhere)  │
 │ verify + grant  │                              │  profiles · subscriptions  │
 └─────────────────┘                              │  households · seats(#cap 6) │
                                                    │  clockwatch · pantry       │
 ┌─────────────────┐  Stripe-Signature (HMAC)     │  matters (envelopes)        │
 │ stripe-webhook  │─────────────────────────────│                            │
 │ lifecycle plan  │  customer.subscription.*     └────────┬───────────────────┘
 └─────────────────┘                                       │ SELECT dates only (service role)
                                                  ┌────────▼────────┐  RESEND_API_KEY  ┌────────┐
                                                  │ daily-digest    │──────────────────▶│ inbox  │
                                                  │ cron 0 7 * * *  │  dates, never     └────────┘
                                                  └─────────────────┘  content
```

## Tables & RLS (0001 + 0002 + 0003)
| table | holds | plaintext leakage | RLS |
|---|---|---|---|
| `profiles` | email, plan, stripe_customer_id, sync_salt, household_id, digest_opt_out | email + plan are the account | read own; update own **non-plan** fields only; plan/salt/stripe written only by service role |
| `subscriptions` | Stripe lifecycle rows | ids only | owner read; writes service-role only |
| `households` | ownership row | — | owner read/insert |
| `household_seats` | invite email → household_id | invitee email | owner manages; invitee reads own; hard cap 6 (trigger `household_seat_cap`) |
| `clockwatch_entries` | deadline envelope | `due_date` routing date | owner r/w |
| `pantry_items` | pantry envelope | `expires_at` routing date | owner r/w |
| `matter_entries` | complaint-tracker envelope | `follow_up_date` routing date | owner r/w (0002) |
| `profiles.digest_opt_out` | new in 0003 | one boolean | same as profiles |

Encryption: PBKDF2-250k (salt in `profiles.sync_salt`, not a secret) → AES-256-GCM (random IV per item) → envelope `{v:1, iv, ct}` base64. The vault passphrase never exists server-side; losing it = unrecoverable ciphertext. Wrong passphrase → rows skipped and reported as “skipped N”, never guessed.

## Functions (all Deno, all verify before acting)
| function | trigger | verifies | writes | idempotent | failure posture |
|---|---|---|---|---|---|
| `claim-plan` | Payment-Link success redirect → app POSTs with user JWT | JWT; Stripe session (`mode=subscription`, `status=complete`, `payment_status=paid`, **checkout email == account email**) | `profiles.plan='household'`, `stripe_customer_id`, best-effort `subscriptions` upsert | yes | non-paid/mismatch → 402/409, no writes; Stripe down → 502, nothing activates, safe retry |
| `stripe-webhook` | Stripe → endpoint, `customer.subscription.*` | `Stripe-Signature` HMAC-SHA256 + timing-safe compare | `profiles.plan` +02:00/-00:00 transitions; `subscriptions` upsert; orphan customers recorded with user_id NULL | yes | unknown customer never dropped; bad sig → 400 |
| `daily-digest` | cron POST (07:00 UTC) | service role only | none (read-only) | yes (pure) | Resend failure logged in response; next cron retries; honors `digest_opt_out` (falls back cleanly if 0003 not yet run) |
| (`claim_household_seat` is an RPC, not a function) | app sign-in | `auth.uid()` | binds invited email → household plan | yes | cap enforced by trigger |

Claim order matters: **claim-plan grants at checkout; the webhook keeps the truth honest afterwards** (renewal / cancel / downgrade / dunning flips plan).

## Secrets matrix (never in the repo; set via `supabase secrets set` / host env)
| name | used by | notes |
|---|---|---|
| `SUPABASE_SERVICE_ROLE_KEY` | all functions | auto-provided to Edge Functions; bypasses RLS — keep out of the client |
| `SUPABASE_URL` | all functions | auto-provided |
| `STRIPE_SECRET_KEY` | `claim-plan` | live/test parity with your Stripe account |
| `STRIPE_WEBHOOK_SECRET` | `stripe-webhook` | from the webhook endpoint config |
| `RESEND_API_KEY` | `daily-digest` | also wired as Supabase Auth SMTP for magic links |
| `DIGEST_FROM` | `daily-digest` | `Petty <hello@yourdomain>` |
| `APP_URL` | `daily-digest` | link target in the email body |
| `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` | **the app** (host env, not Edge) | anon key is safe by design; RLS is the boundary |

## Deploy order (from zero)
1. Supabase project → SQL editor, in order: `0001_init.sql` → `0002_matters.sql` → `0003_digest_optout.sql`.
2. Auth → URL configuration: site URL + redirects (`https://<domain>/`, `http://localhost:5173` for dev); SMTP → Resend (verify SPF/DKIM/DMARC to avoid spam).
3. `supabase functions deploy claim-plan stripe-webhook daily-digest`
4. `supabase secrets set STRIPE_SECRET_KEY=… STRIPE_WEBHOOK_SECRET=… RESEND_API_KEY=… DIGEST_FROM=… APP_URL=…`
5. Stripe: 2 Products + 2 Payment Links (success URL `https://<domain>/?billing=household&session_id={CHECKOUT_SESSION_ID}`) → Customer Portal enabled → Developers → Webhooks → `https://<project>.supabase.co/functions/v1/stripe-webhook` with `customer.subscription.*`.
6. Host env (Cloudflare Pages/Netlify): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` → redeploy the app.
7. Dashboard → Edge Functions → `daily-digest` → Schedules → `0 7 * * *`.
8. Smoke test, in order: magic-link sign-in → `claim_household_seat` claim (if invited) → E2EE sync round-trip (expect `skipped N` with a deliberately wrong passphrase) → checkout with Stripe **test** card → app banner flips "verified" → webhook delivery log shows 200.

## Failure modes & what the user sees
- **Resend down / domain unverified** → no digest email lands; app unaffected; magic-link delivery also degrades — keep the test sender until DNS verifies.
- **Stripe API down during claim** → 502, no entitlement activates, retry is safe (idempotent).
- **Wrong vault passphrase** → sync completes, wrong rows counted as skipped; local data never clobbered before remote success (sync throws before local writes if any remote read fails).
- **RLS blocks a direct plan flip from the client** → by design; only functions/webhook touch `profiles.plan`.
- **Supabase free tier pauses (~1 week idle)** → sign-in/sync/digest all pause; wake from dashboard; Pro ($25/mo) when real users arrive.
- **Digest runs before 0003 lands** → falls back to `select('email')` and treats everyone as not-opted-out; never fails the whole run.
- **Someone tries `?billing=household` without paying** → no session_id ⇒ nothing activates anywhere; with a foreign session_id ⇒ 409, no writes.

## Not here, by design
No LLM · no complaint content on the edge · no photos (IndexedDB only) · no telemetry/analytics beacon · no open inbound API (functions are POST-only, keyed) · no public buckets · no rate-limit code inside functions (platform limits apply; cron is single-fire) · local deletes do not propagate (tombstones are v2).

## Known gaps — honest list
1. **No owner UI for seats**: households/seats/invite→claim backend is complete (cap trigger included), but The Black Book/Account modal have no “invite household member” screen yet. Invites today = owner inserts rows by SQL.
2. **Digest opt-out has no in-app toggle yet** (0003 only flips the flag; support/delete-account is the lever).
3. Edge Functions are **engineered and reviewed, never executed against a live project** — every claim above is verified by reading, not by traffic.
4. Webhook first-link path via `metadata.email` relies on the owner setting metadata on Payment Links; `claim-plan` (session-id claim) is the documented, recommended route.
5. No automated tests for function logic (Deno) in the CI gate — gate covers the app (`npm run gate`), functions are hand/eye-checked. Deno-less environment flagged in §Deploy.

Verification stance: regulation/legal content is never here — this file documents transport only. See `reports/rights-verification-2026-11-29.md` for what is and is not verified in the product.
