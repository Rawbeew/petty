# Petty — Worldwide Rights & Regulator Localization

How every country — and the obscure-but-load-bearing authorities almost nobody knows — plugs into one data
contract. Written 2026-11-29. No legal claim in this document has been print-approved; it describes the
machine, not the law.

## The five modules

| Module | What it holds | Truth status |
|---|---|---|
| `src/data/rights.ts` | The contract: levels of government, 12 domains, `RightsEntry` with citations, channels, deadlines, remedies, escalation | Contract only + dated protocol |
| `src/data/world.ts` | **Every** sovereign jurisdiction worldwide — 54 Africa, 35 Americas, 50 Europe (CoE-inclusive), 44 Asia (+5 transcontinental listed under Europe), 14 Oceania — plus territories/Crown Dependencies. `packStatus`: `content-started` → `launch-ring` → `eu-framework` → `scaffold` | Registry only; listing ≠ coverage |
| `src/data/regulators.ts` | Regulators & redress bodies worldwide, heavy on the obscure: Dubai's DFSA/RERA/VARA, India's DCDRC three-tier, Spain's OMICs, Sweden's Energimarknadsinspektionen, Korea's KCA, Peru's SUNASS, Colombia's SIC. `signature: true` marks the obscure-but-load-bearing | Integrity-gated; verification dated per entry |
| `src/data/ng.ts` | Nigeria federal pilot — NERC/NCC/CBN/FCCPC/NAFDAC/SON/NCAA/NDPC/NESREA (verified 2026-11-29 where reachable) | **Documented subset only** — rest labelled |
| `src/data/ngStates.ts` | All 36 states + FCT. Federal ladder applies everywhere; state statutes/authorities/courts are **deliberately UNVERIFIED** with per-state open questions | Shipping unverified, by design |

## The non-negotiables

1. **Citation or silence.** A `documented` entry requires: statute read from a primary source (gazette/official
   journal/regulator's own site), regulator identified at the correct level of government, and a channel
   verified reachable — then `verifiedAt` stamps it. Anything less renders as "Petty is researching this."
2. **Level honesty.** What the state enforces, the state enforces; what the federal enforces, the federal
   enforces. Never blend them into one "national" paragraph.
3. **Unreachable is data.** A bot-walled or dead page is recorded with the date and named (see
   `reports/rights-verification-2026-11-29.md`) — never guessed around, never pretended live.
4. **No invented URLs.** An omitted `url` is a known unknown; a wrong link is a fabricated link.
5. **The UI may only print `verifiedAt != null` as actionable.** `partial`/`unverified` entries are guidance
   with visible badges; letters generated from them must refuse to cite unverified content.
6. **Every status flip is enforced by `scripts/rights.test.ts`.** The gate fails the build — not the user.

## How to promote a jurisdiction from scaffold → documented

1. Read the primary instruments (statute/gazette). Record exact names + sections in `legalBasis`.
2. Identify the responsible regulator **at the correct level** (supranational / federal / state / local).
3. Verify the official channel (portal/phone/address) reachable from the build network or note it bot-walled;
   record `urlStatus` + date.
4. Extract evidence list, deadlines (verbatim), remedies, and the escalation ladder — from the instrument,
   not from blogs.
5. Stamp `verifiedAt`, set `status`, write the verification log in `reports/rights-verification-YYYY-MM-DD.md`,
   and flip `packStatus` (only NG→ring→framework transitions are allowed through the gate).
6. For Nigeria: each state needs the seven open questions in `ngStates.ts` answered from Oyo-style primary
   sources before its `housing-eviction` / `public-services-lga-waste` / `small-claims` entries may ship.

## Rollout order

1. **Nigeria** — federal pilot (done this pass) → Oyo State → Lagos → remaining 35 states + FCT.
2. **Launch ring** — US, GB, CA, AU: full 12-domain passes, states/provinces/territories layered US→/AU→/CA→/GB.
3. **EU + EFTA/EEA** — supranational framework from EUR-Lex (Directive 2011/83/EU, GDPR 2016/679,
   Directive 2005/29/EC, CPC Regulation) is already verified; the 27 national channel packs come next.
4. **Everyone else, driven by where Petty members actually are.** The registry is global today; the
   *content* lands in member-concentration order. Until then, scaffold countries display the verification
   protocol, not legal conclusions.

## Nigeria pass status (2026-11-29)

- Federal: documented — NERC (both entries), NCC (622 ladder), CBN CPD, IBEDC-3-step; portal-only — FCCPC,
  NAFDAC, SON, NCAA, NDPC; partial — employment (NICN verified; FMLE unreachable; ₦70k figure secondary);
  unverified — Oyo State tenancy (sources conflict — do not print), all LGA desks.
- States + FCT: 111 state entries generated (3 per state: tenancy, LGA/public services, small claims) —
  all `unverified` by construction; the test suite asserts it.
- Federal gaps this pass: tax & debt (FIRS/JTB), labour.gov.ng, Oyo statute, state electricity commissions.

## The worldwide Rights desk (shipped 2026-11-29)

`RightsDesk` (in Comeuppance/Recover view) — the complaint flow, in-app, frictionless:
1. Pick market (all ~197 nations + supplements, grouped by continent) → pick subdivision where one exists (NG 37 · US 50+DC · CA 13 · AU 8).
2. Pick the problem in the user's own words (search or the 12-domain icon grid of ~48 issues, English for now).
3. The engine prints your **ladder, in order** — the business (letter first, always) → sub-national desk → federal regulator → court — with a dated verification badge per rung and an auto-loaded complaint letter per step (citations only where Petty verified the instrument; `docs/WORLDWIDE_LOCALIZATION.md` governs promotion).

Module map: `data/issues.ts` (~48 issues) · `data/portalGuides.ts` (40 portal walkthroughs incl. unreachable-portal naming) · `lib/rightsRoute.ts` (deterministic `(market, division, issue) → ladder`) · `lib/rightsLetters.ts` (citation-gated letters) · `components/RightsDesk.tsx` (UI). Gate: `scripts/rights.test.ts` enforces all of it in `npm test`.

Nigeria depth as of this pass: every state + FCT resolves the *federal ladder* plus state-labelled rungs — LASCOPA (Lagos, channels corroborated 2026-10 press: 080 0005 2726 · lasgcopa@gmail.com), Oyo tenancy lane (UNVERIFIED — no notice period printable), per-state LGA/small-claims rungs (all `unverified`). Nigeria federal: NERC/NCC/CBN lanes documented & verified 2026-11-29; FCCPC/NAFDAC/SON/NCAA/NDPC portal-only; NICN verified.
EU-level law current to Nov 2026: Directive 2011/83/EU (consolidated 2026-09-27), Directive 2005/29/EC amended by **Directive (EU) 2024/825** (green-transition empowerment, in force). UK: FCA how-complain current page (2025-05-20) — firm outcome in writing **8 weeks** (payment/e-money 15/35 business days), FOS within **6 months**, complaint window: 6 years from the problem or 3 years from awareness. US: FCC complaint door live (fcc.gov/complaints), CFPB complaint live with ~15-day company response norm.

What is NOT claimed: any scaffold-market channel; any state statute noticed only via secondary sources; any fee schedule, cap or notice period this session has not read from the instrument.


## The unification & the tracker (2026-11-29, later sitting)

The original US ComplaintDesk was **merged into the worldwide desk** — one flow now carries the whole loop:
problem (pick market → division → issue) → facts (shared with the scanner/pantry case file, on-device) →
ladder + auto-loaded letters + portal guides → **THE TRACKER** (`Matters.tsx`): reference no., filed date,
expected response (56 days ≈ FOS 8-week frame), follow-up lands on the Clockwatch (source `complaint`),
resolution logged as recovered amount (₦/$/£/€/… bucketed by currency — never summed across currencies;
unparseable amounts stay untracked rather than guessed). Export: JSON one-click.
Modules: `src/lib/matters.ts` (localStorage `petty.matters.v1`) · `Matters.tsx` · `0002_matters.sql` ·
E2EE sync in `sync.ts` (routing date = expected follow-up; everything else is an AES-256-GCM envelope) ·
`scripts/matters.test.ts` wired into `npm test` (round-trip of a matter through real encrypt/decrypt).
Deterministic; the tracker tracks money, it does not advise on law.
US ladder addition: county/city health department lane for food-poisoning (ported from the retired desk;
pattern verified, per-county links not — ships `unverified` with the exact search pattern printed).
`ComplaintDesk.tsx` deleted; `lib/complaintLetters.ts` retained ONLY for FoodFraudCard (US food pack);
`lib/complaints.ts` retained as the tested rules-engine reference. Gate green after the merge.

## Accounts & billing activation path (2026-11-29, later sitting)

The old gap closed on-device: checkout returns to `/?billing=household&session_id={CHECKOUT_SESSION_ID}` →
`claimHouseholdPlan` calls the new `supabase/functions/claim-plan` Edge Function → it verifies the session
against the Stripe API (mode=subscription, status complete, payment_status paid, **checkout email must match
the signed-in account**) and flips `profiles.plan='household'` (+ `stripe_customer_id`, best-effort
`subscriptions` upsert). The plan unlocks only after this server-side verification; a failed claim unlocks nothing anywhere.
The `stripe-webhook` remains the lifecycle source of truth (renewals/cancels). VaultView now shows plan
SOURCE (honour vs verified) and a live-status activation checklist (Stripe links / portal / env / functions).
Navbar shows a Household chip on enrolled devices (sm+). Terms § Accounts updated; README § Billing/Accounts
now deploy `claim-plan` alongside `stripe-webhook`. Without accounts, no entitlement unlocks — there is no offline/self-reported path (removed 2026-11-30).
as designed: law is never behind the sign-in door.
