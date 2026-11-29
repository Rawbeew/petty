# The whole app, end to end — from README to where we are
2026-11-30 · Petty v2.7.0 · walkthrough for the owner

Petty is a **local-first legal remedy console**: a complaint desk that watches the law on your behalf and never asks for your data. Stack: Vite + React 18 + TypeScript strict, no backend required to run; optional Supabase edges bolt on after sign-in. Repo is public, Apache-2.0, single maintainer. ~9.7k lines of app code (excluding tests), 4 SQL migrations, 3 Edge Functions.

## 1. Boot sequence (60 seconds)
`index.html` (CSP allowlist: only the agencies we call, and `api.stripe.com` patterns for checkout) → `src/main.tsx` (StrictMode; registers `public/sw.js` shell only in production; the shell never caches agency data) → `src/App.tsx`:
1. **Capture `?billing=household&session_id=cs_…`** in the state initializer (URL scrubbed before first paint). Nothing unlocks here. A server must verify.
2. **Mount `<Ticker />`** — statute-law ticker (Montreal 31(4), EU261/UK261, CTA, FCA deadlines — facts, not headlines).
3. **Mount `<DailyBrief />`** — the reason to open the app daily: rotating social-justice action line + streak + “After breakfast, how was service?” debrief (see §5).
4. **Render the active view** inside `<ErrorBoundary>` + `<CaseProvider>` (context: `goComplaint()` → view “recover”).
5. **`<ComplianceStrip />`** — permanent legal frame: information-not-advice · version · TERMS & HONESTY.

Layout budget: `App` owns view switch + billing-return capture; `Navbar` owns pack selector (US/GB/CA/AU/EU/GL), view tabs, PREMIUM chip (renders only with a verified cached plan), and sign-in entry (appears only when Supabase env vars exist).

## 2. The four views, in order
### SIDE-EYE (`RadarView`) — awareness
Live agency-reported signals on an SVG world scope (weather · health · dispatch · stops · courts · money · luggage): openFDA, NWS/ECCC alerts, CPSC/UK FSA recalls (via `src/lib/live.ts` + `src/lib/pipeline.ts` `partitionEligible` → safety filter → rank), K-anonymity ≥ 25 per map cell, no live audio. Below: recall cluster cards (`SafetyCard`), Global backbone pack (all regulators from `packs.ts`), and a tappable “report a safety hazard” flow. `CaRecalls` hydrates Canada. Nothing leaves the device except the read-only agency GET calls.

### RECEIPTS (`GuardView`) — the pantry ledger & receipts of record
Tabs: **Recall Scanner** (barcode/text scan + IngestedPortals cache-marked “SCRAPED, MARKED AS SUCH”), **Docket Search** (Find Case Law / CourtListener, `src/lib/courtlistener.ts`), **Herald Cuts** (ClipStudio — on-device captioned clips), **Field Wire** (transmissions stills, logged exhibits), **Label Lies** (food fraud flags), **The Pantry** (`PantryLedger` — expiry watch feeds Clockwatch; IndexedDB `petty-household`). Also imports litigation sweep (`LitigationSweep`) and deposition utilities. Doctrine: photos never leave, by design.

### COMEUPPANCE (`RecoverView`) — where remedy happens
The complaint desk, top to bottom:
- **TransportDesk** (`TransportDesk.tsx` + `src/transport.ts`): EU261/UK261/CTA/Montreal (1519 SDR) compensation engines — distance bands, notice windows, letter text.
- **DepositPacket / WagePacket** (`src/lib/packets.ts` + data/packets.ts): statute-cited claim packs (`§ 1950.5(g)` CA 21-day deposit; wage gap computation) → `.txt` download.
- **Clockwatch** (`Clockwatch.tsx` + `src/lib/reminders.ts`): deadline watcher, 5 free manual clocks; **keeps all records forever** (lifetime `watched/beaten/deleted` stats; no bulk purge).
- **SettlementWatchlist** — class-action sightings to claim against.
- **RightsDesk** (`RightsDesk.tsx` + `src/lib/rightsRoute.ts` + `data/rights.ts` + `data/world.ts`): the worldwide desk — **220 cataloged jurisdictions · 258 regulators** (138 signature-tier), NG = federal pilot + 37 states + FCT; every entry carries `legalBasis` or UNVERIFIED status; citation-or-silence gate enforced by `rights.test.ts` / `rights gate` suite; selector auto-loads the complaint body; every mapped regulator needs a callable/portable path or in-app guide (`data/portalGuides.ts`). Never a statute-cited letter without a citation.
- **Matters** (`Matters.tsx` + `src/lib/matters.ts`): THE TRACKER — file reference → status ladder (open→filed→awaiting→response→resolved/escalated) → Clockwatch follow-up → recovery tally per currency + **Advocate Dossier** export (new: causation-style .txt from your matter; switching-cost moat).
- **THE DRILL** (new: `Drill.tsx` + `data/drill.ts`): daily statute-literacy rep; 12 seeded reps from the shipped doctrine; on-device streak/best-run; makes users smart, not anxious.

### THE BLACK BOOK (`VaultView`) — the machinery, printed
1. **Registry table** — every regulator, license posture per feed, audit-stamped (`reports/link-audit-2026-11-26.md`); portal URLs + wired APIs; EU national packs flagged for verification; GL backbone rows flow into every market.
2. **TariffWatch** — live price observations with links.
3. **Pricing panel** — Premium $8.88/seat/mo · $88.80/yr (≈ PPP line via World Bank ICP from the active desk) · Team $11.88/seat (13 seats = $154.44/mo; base $8.88 + $3 institutional) · Org $639.36/mo · $6,393.60/yr (×3 rate, 2 months free) + 25+ contact lane; verified-only claim; live Stripe links required before anything charges (`isBillingConfigured/isTeamConfigured/isOrgConfigured`).
4. **Privacy & Telemetry** — opt-in, counters-only (see §4), default OFF.
5. **Badge** — voluntary “Powered by Petty” attribution (`docs/BADGE.md`), self-hosted, no pixels.
6. Registry rows behind **citation-or-silence**; UNVERIFIED stays UNVERIFIED.

## 3. Data & storage map (nothing leaves unless you say so)
| Store | What lives there | Leaves? |
|---|---|---|
| `petty-household` (IndexedDB, `lib/household.ts`) | Pantry/expiry items; case-file photos (blob) | Never — photos never leave in any mode |
| `petty.reminders.v1` | Clockwatch items | Only E2EE ciphertext to your account, opt-in sync (`lib/sync.ts`; `matters.ts` with only follow-up date plaintext, disclosed in Terms) |
| `petty.matters.v1` | THE TRACKER (caption, timeline, status, recovery) | Same as clockwatch — ciphertext only, opt-in |
| `petty.clock.stats.v1` · `petty.drill.v1` · `petty.brief.v1` · `petty.debrief.v1` | Lifetime moat counters (watched/beaten/deleted), drill XP, brief streak, service-debrief lanes | Never |
| `petty.telemetry.counters.v2` | OPT-IN counts (day × event) | **Only** with toggle ON **and** Supabase configured **and** migration 0004 applied — to your own counts-only table, no ids |
| `petty.auth` (Supabase) | Magic-link session (only if accounts configured) | n/a — auth token to your own project |
| `petty.pack` | Desk you last chose (auto-detected from browser language on first visit) | Never |

Static shell: `public/sw.js` — stale-while-revalidate for assets only; never agency responses. `public/_headers` — nosniff, frame deny, referrer downgrade. **CSP** in `index.html` — explicit connect-src allowlist (agencies + supabase if wired + Stripe); anything missing fails closed by design.

## 4. Edge layer & identity (optional, dormant by default)
- `supabase/migrations/` 0001_init (profiles, subscriptions, RLS) → 0002_matters → 0003 digest opt-out (default opt-out; dates-only) → **0004_telemetry_counters** (new; counts-only, no policies; `bump_telemetry` security-definer RPC).
- Edge Functions: `claim-plan` (verify Stripe Checkout session server-side; email must match; 402/409 on failure — no optimistic unlock), `stripe-webhook` (customer.subscription.* sync; service-role only), `daily-digest` (07:00 UTC cron; dates-only, honors opt-out; never content). See `docs/EDGE_ARCHITECTURE.md`.
- `lib/supabase.ts` — everything unreachable until VITE_SUPABASE_URL/ANON_KEY exist; no sign-in UI renders.
- `lib/e2ee.ts` + `sync.ts` — AES-256-GCM envelope, PBKDF2-250k; server sees ciphertext; key derived from your passphrase.
- `lib/telemetry.ts` — the only non-zero network counters; default OFF; whitelist of 9 event names; day granularity.

## 5. The daily loop (new today)
`DailyBrief` = daily social-justice action + streak (“DAY N OF THE PRACTICE”) + **“HOW WAS SERVICE YESTERDAY?”** — two-second tap: All fine / Money & banks / Health / Home & utilities / Something else, counted on-device; two same-lane taps surface “That’s a pattern — open the right desk →”. The brief is **self-learning on this device** (`src/lib/bandit.ts`): lanes you tap gain weight; the date-seeded rotation leans toward them within days. The Drill ramps to higher levels on your recent accuracy. Nothing phones anywhere — weighting is local and inspectable. That is “after breakfast, how is service?” — an attention economy you run for yourself, not one that runs on you.

## 6. The X/Cloudflare lesson, applied (logic & results, not code)
X optimizes for **time-to-predicted-engagement**; Petty optimizes for **time-to-closed-remedy**. The pipeline, straight across:
- Candidate sources (X: follows + interest graphs) → **Petty: signals** (recalls, weather alerts, stop data, deposits due, outages, your own service debrief).
- Hydration (X: hydrate features) → **enrich with the statute** (which rule, which window, which evidence).
- Ranking (X: heavy ranker) → **Eligibility + citation gate** (`pipeline.partitionEligible` → focus by market/harm → never show an uncited claim).
- Filtering (X: visibility filters) → **Safety filter** (urgent medical → “call a doctor first”; irreversible steps never suggested).
- Serving + writeback (X: engagement logging) → **THE TRACKER + Clockwatch follow-through + THE DRILL reps** (opt-in counters only).
- Result measured honestly: not DAU — **matters filed → followed → recovered**, plus drill accuracy (literacy gain), plus debrief lanes cleared without us (graduation). No hiring of the attention of vulnerable people; we sell flat remedy, we don’t rent cycles.
See `docs/MOATS.md` for the whole board (verified registry estate · evidence-gravity · counter-positioning · attribution distribution · brand · process · gov/org relationships). X’s code itself is AGPL-3.0 — patterns only, nothing to import; Grok-1 is Apache-2.0 but substitutive for nothing Petty does.

## 7. Money, honestly
Nothing charges. `billing.ts` ships empty Stripe links; Vault panel says NOT CHARGING YET; with links absent, `claim-plan` can’t even verify. When live: flat only, 2 months free annually, verified activation, one Tap (Stripe portal) to manage/cancel, never a percent of anyone’s recovery. Team $8.88/seat (12+owner) · Org ×3 flat · 25+ = contact, flat, scope not seats. `docs/MONETIZATION.md` has the full doctrine and rejected-fee table; `docs/B2B.md` has Lanes 1–7 (audits · training · deployment · ports · grants · retainer · GOVERNMENT partnerships incl. aggregate-only console).

## 8. Verification culture (how this repo stays honest)
- `npm run gate` = tsc + eslint + 11 test suites + build. RIGHTS GATE: 220 jurisdictions, 258 regulators (138 UNVERIFIED-flagged), NG + 37 states + FCT; ladder planner; citation gates; E2EE round-trips; matter lifecycle; doctrine assertions (no LLM imports in compliance path; no innerHTML; zero-hit keywords).
- `scripts/verify_links.py` — the registry audit (writes dated reports/ in this repo; last full run 2026-11-26; re-running today).
- CI: `.github/workflows/*` — gate on PR; `sdr-refresh` unaudited (known gap).
- Past audit: `reports/moe-audit-2026-11-29.md` (CSP headers, _headers pinning, version drift fixed; non-goals: no a11y tooling, no runtime CSP violation beacon — doctrine).
- **Verified-only entitlement** (2026-11-30): no self-reported unlock anywhere; `?billing=household` without a backend unlocks nothing and says so (accounts-off / noref honest states in App.tsx).

## 8.5 Government API wiring plan (`docs/API_WIREUP.md`)
Ranked targeting list, all gated at UNVERIFIED/KNOWN-GOOD reviewed today: CFPB complaints API (KNOWN-GOOD, CC0, no-key) → EUR-Lex CELLAR SPARQL (EU law spine) → NBS (NG reference market) → eCFR/govinfo (citation freshness) → data.gov/gov.uk Content API → BoC/StatCan/EUROSTAT FX+wages. License-gated sources (CanLII, FCA registers) stay link-out — never embedded.

## 9. Where we are / what’s dormant / what’s next
- **Live today:** everything local (letters, packets, clocks, tracker, drill, debrief, daily brief, registry w/ audit stamps, in-app worldwide desk).
- **Built but dormant:** Stripe checkout (links empty), accounts + E2EE sync (env vars absent), daily-digest cron, vault sync UI.
- **Blocked on owner:** push to GitHub (no creds here — 6+ commits local), Stripe links, migration 0004 deploy, B2B lane sign-offs, 25+ tier pick (A vs B), PAT revocation, premium pricing activation, orgContact.
- **Honest gaps:** no automated a11y, no runtime CSP beacon (doctrine), EU national packs unverified beyond label, many bot-walled portals (marked), NDPC/CBN/etc. unverifiable from here, no salary in sight (it’s patronage-plus-org-flat economics), no network effect claims ever.
- **New today:** Advocate Dossier · THE DRILL · service-debrief daily loop · $8.88 seat pricing with Org ×3 · verified-only activation · language auto-select · MOATS.md · B2B Lane 7 · 25+ policy · link audit re-run in flight.

## 10. File index (one line each)
- `src/App.tsx` — composition root: billing capture, view switch, ticker/brief/strip order — every unit tests nothing but runs everything.
- `src/components/Navbar.tsx` — pack selector + view tabs + PREMIUM chip (verified-only).
- `src/components/Ticker.tsx` — the law, one line at a time.
- `src/components/DailyBrief.tsx` · `src/data/dailyBriefs.ts` — daily action + service debrief (all on-device).
- `src/components/RadarView.tsx` + `lib/live.ts` · `lib/pipeline.ts` · `data/signals.ts` — agency-signal scope.
- `src/components/GuardView.tsx` + `PantryLedger.tsx` · `ClipStudio.tsx` · `FieldWire.tsx` · `FoodFraudCard.tsx` · `CaRecalls.tsx` · `DocketSearch(courtlistener)` · `LitigationSweep.tsx` — receipts.
- `src/components/RecoverView.tsx` + `TransportDesk.tsx` · `DepositPacket.tsx` · `WagePacket.tsx` · `SettlementWatchlist.tsx` · `RightsDesk.tsx` · `Matters.tsx` · `Drill.tsx` — remedy.
- `src/components/VaultView.tsx` + `TariffWatch.tsx` — registry, pricing, telemetry toggle, badge.
- `src/lib/{safeStorage,reminders,matters,dossier,e2ee,sync,telemetry}.ts` — on-device data, sync/ciphertext, counters — all local-first with E2EE paths.
- `src/statutes.ts` · `src/data/{rights,world,packs,regulators,issues,portalGuides,packets,ng,ngStates,states,signals}.ts` — the legal corpus (the moat seed).
- `src/config/billing.ts` — seat-anchored pricing; verified-claim cache.
- Everything else is chrome: `ui/*.tsx`, `design/*.css` (tokens, motion), `assets/` via Vite.
