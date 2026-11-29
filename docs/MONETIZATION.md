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
- **PREMIUM — $20/mo · $200/yr** — ChatGPT-Plus anchor, 2 months free annually. Unlimited Clockwatch, verified badge option. Wired in Stripe when links land.
- **TEAM — 12 seats + the account owner (13 seats), $25/seat/mo → $325/mo · $3,900/yr** *(ChatGPT-Team anchored; sign-off pending)* — tenant unions, legal-aid clinics, worker councils. Priority on audit refreshes (reply, not SLA). Same entitlement; 13 seats flat, unmetered.
- **ORG — 24 seats, flat $6,000/yr** *(ChatGPT-anchored: 24 × $25 × 12 months with 2 months free; sign-off pending)* — consumer offices, national councils, grant-funded bodies. Annual link-audit refresh commission (or separate flat fee — owner's call).
- **ENTERPRISE — custom flat** — custom market ports (e.g. a US/GB state pack for a consumer office), co-branding, support channel. Via SECURITY.md contact path until a domain exists.
- **Patronage** *(pending owner decision)* — one-time tip / lifetime “Founding Patron” badge on-device; never features.
Bands unlock the same verified-claim entitlement today; activation is exclusively server-verified (Stripe → claim-plan → cached on device) — no self-reported/honor path exists anywhere in the codebase. Seats are a licensing term, flat and unmetered; nothing tracks or caps seats — flat means flat.
- **Org 25+ seats** — above the published Org band there is no public price: custom flat engagement scoped per deal (docs/B2B.md Lanes 4–6). “25+ seats — contact us” is a scoping conversation, not a discount tier.

### On “8.8p per seat” — readings, computed
The brief said “8.8p per seat”. Three honest readings, none silently chosen:
1. **$8.80/seat/mo** → Team 13 × $8.80 = **$114.40/mo ≈ $1,373/yr**; Org 24 × $8.80 × 10 (2 free months) = **$2,112/yr**. Surprisingly generous.
2. **£8.80/seat/mo** → identical in £; at 1.27 GBP→USD ≈ **$145/mo · $1,740/yr Team; Org ≈ $2,680/yr**.
3. **The typo reading — “$8.80” as a typo of “≈$88” or of “8.8% of ChatGPT”** — not actionable; discarded.
Given “or let’s just follow chatgpt pricing” authorized as the fallback, the shipped defaults follow ChatGPT: $20/mo Plus anchor → Premium $20/mo; Team anchor $25–30/seat → Team $25/seat; Org = 24-seat flat annual with 2 months free. **If the owner confirms $8.80 (reading 1 or 2), all three recompute in one pass — they live in `src/config/billing.ts` and the Vault panel.**

## Revenue math at honesty scale (owner's real numbers required; examples illustrative)
Infra: $12/yr domain + Supabase free (Pro $25/mo at 100+ users) + Stripe ~2.9%+30¢/charge + Actions minutes.
With **zero users**: revenue = $0; obligations = $0/mo (free tier, GitHub free). CTA: none exists yet — that's correct, not a bug.
With **20 premium ($20 × 20 = $400/mo)**: covers Supabase Pro + Stripe fees + domain ~18×/yr; still not a salary.
With **1 TEAM ($3,900/yr)**: ≈ 1 year of Pro + audit sweep travel, or a year of domain ×300.
With **1 ORG ($6,000/yr)**: funds the next three registry verification sweeps outright.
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
