# Petty — B2B beyond the API wrappers
2026-11-30 · owner-editable · no in-app behavior · everything here is flat-fee, commissioned work — never party-funded, never outcome-triggered

## The distinction that matters
"Egov API wrappers" (registry feeds, regulator link-lists, packet generation) are *infrastructure* — licensed narrowly, they commoditize. The moat is **judgment deployed at institutional scale**: audits, verification, training, deployment, and market ports. This file defines the lanes; none are live; none are priced until the owner signs off; none require any new surface in the product.

## Lane 1 — Link & registry audit as a service (the core moat, productized)
Petty's audit estate (reports/link-audit-2026-11-26.md, scripts/verify_links.py, weekly refresh, CSP-honest badge) is commissioned work for institutions that must not cite a dead regulator:
- **What the client gets:** a dated audit of their jurisdiction’s regulator/consumer/authority estate: live HTTP status, license posture of each feed, verification tier, and a remediation diff (dead→fixed or flagged UNVERIFIED).
- **Deliverables:** machine-readable CSV + PDF report, signed by the audit run’s head commit. Includes the link estate Petty itself publishes.
- **Flat fee:** proposed **$1,500 per audit** (one jurisdiction, ≤300 URLs, one refresh) or **$900/quarter** retained refresh. **Signature-tier rush = +$500.** Never a percentage of anything.
- **Conflict rule:** the client is the institution that *consumes* the audit, never the agency whose failures are being audited into validity.

## Lane 2 — Organizer & caseworker training (the practice transfer)
2-hour flat-fee workshops for tenant unions, legal-aid clinics, workers’ councils, consumer groups:
- **Content:** evidence discipline, demand-letter anatomy with the statute-cited engines, the complaint ladder (business → regulator → ombudsman/court with local names), Clockwatch follow-through, tracker lifecycle, privacy posture.
- **Deliverables:** workshop + takeaway packet (all content public anyway) + a private Q&A for caseworkers.
- **Flat fee:** proposed **$600 per session** remote, **$1,200** in-room (travel at cost). Cohort license: any price negotiated flat, never per-head tracked.

## Lane 3 — Deployment for NGOs/unions (self-host + support)
Petty runs fully self-hostable (Apache-2.0). Institutions that want it air-gapped or white-labeled:
- **What they get:** build kit, Docker/static deploy guide, env wiring (their Supabase or none), 3 months email support, one link-audit included.
- **Flat fee:** proposed **$2,500 setup** + **$400/quarter support retainer** (optional). No SLA promises beyond “reply within 2 business days”.
- **Hard rule:** no client data ever routes through Petty; if they self-host, that’s the whole point and we say so.

## Lane 4 — Market ports & market packs (custom registry builds)
The worldwide registry is the asset. A market port = statute-first, primary-source-verified entries for one jurisdiction or one lane (e.g. “all energy regulators in APAC", "labour commissions of MENA") — built to Petty's bar, or not reported at all:
- **Flat fee:** proposed **$3,000–$15,000** by scope (entries verified, refresh cadence, language). Every candidate entry off-source = blank `legalBasis` + status flags; a port that can’t verify ships nothing overconfident.
- **Gate:** owner signs the verification report personally; ports ship with the same confidence badges as the OSS product or they don’t ship.

## Lane 5 — Grant & funder collaborations (no user is ever charged)
Petty as the technical + evidence layer inside an access-to-justice grant: letter engines, registry maintenance, impact measurement (opt-in counters, aggregate only). Proposed model: **flat share of grant funds for specified deliverables**, written into the grant budget — never per-user fees, never success-contingent on cases won. The commons funds this once; it must not meter it forever.

## Lane 6 — Audit-to-fix: verification desk (continuous, optional retainer)
For regulators/consumer bodies that want inbound error tolerance: a weekly “Monday audit” their webmaster forwards to; Petty responds with a verified diff (dead→fixed, license drifts flagged). Proposed **$750/mo**, capped at one jurisdiction, cancel anytime; public logs opt-out only for security endpoints.

## Lane 7 — Government & public-interest partnerships (the “too big to ignore, too honest to capture” lane)
Status: exploratory — nothing signed, no live endpoint. Governments and public-interest bodies combating what Petty solves can buy outcomes that APIs cannot produce:
- **Agency audit as client** — the Lane 1 audit run *on the agency's own public URL estate* (intake forms, regulator portals, citizen PDFs): what's dead, what's license-gated, what's mislinked, what's unreachable for assistive tech. Deliverable: remediation diff + monitoring cadence. Flat, fee like Lane 1.
- **Self-hosted embeds** — Petty's engines (letters, packets, ladder) embedded on the agency's domain, agency letterhead, agency data policy; zero pixels to Petty; 3 months support included. Flat $2,500–$8,000 by scope (Lane 3 shape).
- **Caseworker pipelines** — Lane 2 training pointed at complaint-resolution units; plus process maps for triage by harm severity (not by sender status).
- **Aggregate-only partner reporting** — a read-only console showing counts from opted-in, content-free counters (Lane 5 of telemetry; migration 0004) rolled up per jurisdiction/day. **Explicitly NOT in scope, ever:** per-person tracking, individual complaint bodies, location-level data, anything derived from the user's vault. If a partner requires per-person data, there is no deal — written into any term sheet.
- **Dashboard implication:** government partners get a **separate, read-only, aggregate counts console** (or simply the monthly audit PDF, which is what Lane 1 already produces). **No PII, no content, no per-case views, no search.** It is not a vanity dashboard — it is a coverage proof: “this desk was used N times across M triage lanes.” Live build only when a partnership exists; speculative dashboards are how scope creep begins.
- **Custom ports for the remit** — consumer, energy, labour, housing ladders in-country + in-language, verification-gated (Lane 4).
- **What we take on for the public sector, taking nothing from citizens:** co-funding from access-to-justice grants via the agency; never procurement of user data; never exclusivity; agency name visible only with consent.

### The “25+ seats, negotiable” question (owner, 2026-11-30) — UNSIGNED PROPOSAL, pick one
Yes — sensible. Two coherent shapes; owner must choose before any of this is published:

**Option A — published ceiling (recommended for stability):** Org = 24 seats flat $6,393.60/yr (×3 seat rate) is the self-serve ceiling. Above it, *published* flat tiers, e.g. **25–49 seats ≈ $8,500/yr · 50–99 seats ≈ $12,500/yr · 100+ agency-wide = custom flat** written into a one-page term sheet. Plus: negotiation happens on **scope** (audit frequency, ports, languages, support SLA, refresh cadence), never on seat-count arithmetic; no logo-value discounts; no multi-year lock-ins with penalties; no per-seat metering anywhere. Stability = no inbound “how low can you go” negotiation; inbound chooses self-serve or custom.

**Option B — contact-us only (owner’s stated shape, least to maintain):** Everything above 24 is “contact us”, flat and scoped per engagement, no public tiers. Cheapest to run; costs you the tire-kickers either way; requires the contact path (GitHub issues / SECURITY.md) to absorb the load and the discipline to say no to percent-discount requests.

**Recommended default until a domain + partner exist: **Option B** (nothing public above the 24), switching to A once 2–3 Org-tier engagements teach us the real ask distribution. Nothing in either option meters seats. Numbers above are placeholders, not pricing — not live until owner signs off and, per doctrine, not quoted anywhere until published in `src/config/billing.ts`.
- Outcome-contingent fees (no share of recoveries, no success fees)
- Selling or licensing individual users’ tracked complaints — there is no such data to sell, by design
- Sponsored “verified” placements for businesses or agencies — placement is never purchase
- B2B work for the *defendant* side of a complaint Petty generated — conflicted out, always
- SLA promises that depend on unowned infrastructure or unverified sources presented as verified

## Sequencing (cheapest first)
1. **Lane 1 pilot on one jurisdiction** — publish the audit report for one market; the methodology is public; the depth is paid.
2. Lane 2 training pilot with ONE named org (consent-first).
3. Lane 3 first self-host for one NGO.
4. Lane 4 port only when a funder funds it — no spec-free custom builds.
5. Lane 5/6 only after lanes 1–3 prove demand. No cold offers to regulators.

## Contact path
None public yet. Until a domain exists: GitHub issues for the Open Social Goods; SECURITY.md path for confidential engagements; “B2B — registry audit” / “B2B — training” / “B2B — deployment” as issue titles. No fee is quoted before a written scope is agreed. Nothing in this file is live pricing.
