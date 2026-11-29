# Petty — monetization doctrine (Cloudflare model, Petty rules)
2026-11-29 · owner-editable · no runtime behavior changes except Pricing UI copy

## The Cloudflare insight, translated
Cloudflare gives away capacity most competitors charge for and treats free users as the business model's fuel, not its loss leader:
- **Free = top of funnel.** Generosity is the advertisement. Petty's equivalent: every statute engine free forever, published, cited, forkable (Apache-2.0), scrutiny welcomed.
- **Revenue concentrates in scale + trust, not volume.** Cloudflare's growth did not come from nickel-and-diming free users; it came from making the *institution* buy, once the institution watched the free thing work. Petty's equivalents, in order of fit:
  1. **Org / Team flat bands** (below) — legal-aid orgs, consumer councils, unions, clinics buy the engine + audit contractually; price flat, published.
  2. **The audit as B2B product** — the Black Book link-audit (refresh script, CI report, verified link estate) is Petty's only moat ("audits, not secrecy", README § License). Sold as a licensed service, never as exclusivity.
  3. **Grants & funder partnerships** — access-to-justice capital funds the commons; no user is ever charged.
- **The network effect is distribution, not data.** Cloudflare learns from traffic; Petty cannot and will not (no ambient telemetry — only the owner-opt-in, content-free counters shipped 2026-11-30, off by default; CSP `connect-src` allowlist, photos on-device). Petty's flywheel is **attribution + community + case proof**: users send letters with Petty on them (attribution is voluntary copy, never hidden), report dead links via GitHub issues (crowd debt-checking for the registry), cite the audit in their own work. That is the entire growth engine and it is free-compatible.

## What free users contribute (enumerate, don't pretend it doesn't happen)
1. **Proof** — installs/usage are the social proof a funder/B2B buyer needs before signing (e.g. “N letters sent this quarter” only if the owner later opts-in to aggregate public counters — today: none are collected; use GitHub stars/issues + case studies instead).
2. **QA for the audit** — link-rot reports via issues; each issue is a free verification sweep.
3. **Word-of-mouth permits** — petitions, tenant unions, workers' groups adopt petitions + share; no paid distribution needed.
4. **Ecosystem embedding** — consumer orgs paste a “Powered by Petty” badge; readers hit the repo, become users, report links, donate trust.
Rule zero of this model: the free tier must never be crippled to force conversion. If a free user never pays, Petty still won — the letters got sent.

## The bands (flat, published, founding-locked; sign-off pending owner)
- **FREE, forever** — law, letters, ladder, tracker (device), unlimited devices. Nothing gated.
- **PREMIUM — $8.88/seat/mo · $88.80/yr** (1 seat; 2 months free annually) — unlimited Clockwatch, verified-claim activation. Wired in Stripe when links land.
- **TEAM — 12 seats + the account owner (13 seats), $11.88/seat/mo (base $8.88 + $3 institutional) → $154.44/mo · $1,544.40/yr** (2 months free) — tenant unions, legal-aid clinics, worker councils. Priority on audit refreshes (reply, not SLA). Same entitlement; 13 seats flat, unmetered.
- **ORG — 24 seats @ 3× seat rate ($26.64/seat) → $639.36/mo · $6,393.60/yr** (2 months free) *(owner-set multiplier, 2026-11-30)* — consumer offices, national councils, grant-funded bodies. Annual link-audit refresh commission (or separate flat fee — owner's call).
- **ENTERPRISE — custom flat** — custom market ports (e.g. a US/GB state pack for a consumer office), co-branding, support channel. Via SECURITY.md contact path until a domain exists.
- **Patronage** *(pending owner decision)* — one-time tip / lifetime “Founding Patron” badge on-device; never features.
Bands unlock the same verified-claim entitlement today; activation is exclusively server-verified (Stripe → claim-plan → cached on device) — no self-reported/honor path exists anywhere in the codebase. Seats are a licensing term, flat and unmetered; nothing tracks or caps seats — flat means flat.
- **Org 25+ seats** — above the published Org band there is no public price: custom flat engagement scoped per deal (docs/B2B.md Lanes 4–6). “25+ seats — contact us” is a scoping conversation, not a discount tier.

### The seat maths, final (owner-set 2026-11-30)
**$8.88 per seat per month** — Premium 1 seat $8.88/mo · $88.80/yr (2 months free); Team 13 seats $154.44/mo · $1,544.40/yr; Org = seats billed at **3× the seat rate** ($26.64/seat) → 24 × $26.64 = **$639.36/mo · $6,393.60/yr**. The ×3 multiplier is the owner's org-institutional premium. If the 25+ lane ever publishes (docs/B2B.md § 25+), tiers continue the same shape — never per-seat metering, always flat.

## Revenue math at honesty scale (owner's real numbers required; examples illustrative)
Infra: $12/yr domain + Supabase free (Pro $25/mo at 100+ users) + Stripe ~2.9%+30¢/charge + Actions minutes.
With **zero users**: revenue = $0; obligations = $0/mo (free tier, GitHub free). CTA: none exists yet — that's correct, not a bug.
With **45 premium ($8.88 × 45 ≈ $400/mo)**: covers Supabase Pro + Stripe fees + domain; still not a salary.
With **1 TEAM ($1,154/yr)**: domain + a third of Pro, or pays for one audit refresh.
With **1 ORG ($6,394/yr)**: funds the next two registry verification sweeps outright.
Neither number funds a salary — don't pretend otherwise in public copy; it's patronage-grade capital, and that's fine.

## Deliberately rejected (doctrine, not taste)
| Rejected | Why |
|---|---|
| % of recovery / success fee | manifesto §"What everyone sells you instead" — that's the product Petty exists to beat |
| Lawyer/agent lead-sale, referral kickbacks | captures the letter's leverage; Petty must never be a marketplace for desperation |
| Ads, sponsorships, sponsored regulators | a "verified" badge you could buy is not verification |
| Selling complaint-pattern data, even aggregate | no rows leave the device; k>25 aggregates would still betray the CNP posture |
| Per-seat metering, overage bills | flat means flat — metered anxiety is the opposite of relief |
| Pay-to-praise public badges for businesses | same capture, shorter profanity budget |

## Sequence
1. Keep free exceptional; keep checkout honest (ship, then announce once).
2. Owner sets final prices/links for Team/Org + decides Patronage (one line answers: “$X / lifetime”) → I wire them dormant→live in one pass.
3. Newsletter/audit cadence (“Sunday audit”) — optional, low-cost, referrals-rich; no tracking pixels.
4. Only when users say “we'd pay to embed this”: Org band launches with one named reference case (consent-first).
5. **B2B services lane (2026-11-30)** — Petty’s moat services, documented in docs/B2B.md: registry audits, organizer training, deployment, market ports. Commissioned work is flat-fee, never outcome-triggered, never contingent on a filed complaint’s success.
Tiering copy lives in Vault → Premium → “FLAT — never a percentage finder's fee”. Org 25+ note: docs/B2B.md carries the engagement lanes; nothing above the published 24 is quoted publicly.


### TEAM economics — the +$3 decision (owner, 2026-11-30)
Team now costs **$11.88/seat** — deliberately **$3 above** the per-seat floor. The honest arithmetic, printed:
- 13 × Premium = 13 × $8.88 = **$115.44/mo** — the "13 accounts" path
- 13 × Team seat = 13 × $11.88 = **$154.44/mo** — the Team plan
- Team costs **$39/mo more than stacking 13 Premiums**. It is NOT a volume discount; it is an institutional convenience premium. That is coherent if – and only if – Team carries value stacked Premiums cannot buy: **priority audit-refresh replies (business-day)**, **consolidated annual invoice + W-9/VAT pack** (Stripe receipts), **org badge embed rights** (your letterhead above ours optional), **one shared ops-export of the matters desk as JSON** for caseworker workflows, **and one seat-pooled Q&A briefing per quarter** while under Lane 2. If an org doesn't need admin consolidation or priority reply, they should open seats as Premium — the honest advice is printed here, not hidden from the sales conversation.
- If the owner prefers **volume inversion instead** (Team cheaper per seat than Premium to eliminate cannibalization), the one-line change is `teamMonthlyPrice: '$7.88'` → 13 × $7.88 = $102.44/mo · $1,024.40/yr. Pick this if adoption matters more than per-seat margin. Both are wired; nothing is set in silicon.

### What each tier is "worth it" for — the sentence per rung
- **FREE** — everything that teaches and remedies: statute engines, letters, ladder, tracker, Clockwatch (5-clock cap), Daily Brief + service debrief, THE DRILL, registry audit stamps. Worth it because it's the whole point; the paid tiers never sell law.
- **PREMIUM ($8.88/mo)** — worth it the day the filing cabinet fills: unlimited clocks, dossier exports, verified claim + E2EE vault sync + daily digest (dates only), verified badge. Fund the registry staying alive; $8.88 is literally one value meal per month.
- **TEAM ($11.88/seat)** — worth it when 12+ humans run one mission: consolidated billing, seat-facing admin, priority audit-reply, shared org materials, Lane 2 training discount. Otherwise, 13 Premiums are legal and we say so out loud.
- **ORG ($639.36/mo, flat ×3)** — worth it when your desk is embedded in an institution: the above for 24 + one commissioned annual audit of YOUR URL estate (Lane 1, worth $1.5k), quarterly briefing, org co-brand packets, the name on the wall (attribution optional). Worth it for the algorithm, not the seats.
- **25+** — worth it as a scoped engagement, not a discount; ops-fee honesty up front.
