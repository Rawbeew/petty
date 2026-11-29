# Petty — monetization doctrine (Cloudflare model, Petty rules)
2026-11-29 · owner-editable · no runtime behavior changes except Pricing UI copy

## The Cloudflare insight, translated
Cloudflare gives away capacity most competitors charge for and treats free users as the business model's fuel, not its loss leader:
- **Free = top of funnel.** Generosity is the advertisement. Petty's equivalent: every statute engine free forever, published, cited, forkable (Apache-2.0), scrutiny welcomed.
- **Revenue concentrates in scale + trust, not volume.** Cloudflare's growth did not come from nickel-and-diming free users; it came from making the *institution* buy, once the institution watched the free thing work. Petty's equivalents, in order of fit:
  1. **Org / Team flat bands** (below) — legal-aid orgs, consumer councils, unions, clinics buy the engine + audit contractually; price flat, published.
  2. **The audit as B2B product** — the Black Book link-audit (refresh script, CI report, verified link estate) is Petty's only moat ("audits, not secrecy", README § License). Sold as a licensed service, never as exclusivity.
  3. **Grants & funder partnerships** — access-to-justice capital funds the commons; no user is ever charged.
- **The network effect is distribution, not data.** Cloudflare learns from traffic; Petty cannot and will not (zero telemetry, CSP `connect-src` allowlist, photos on-device). Petty's flywheel is **attribution + community + case proof**: users send letters with Petty on them (attribution is voluntary copy, never hidden), report dead links via GitHub issues (crowd debt-checking for the registry), cite the audit in their own work. That is the entire growth engine and it is free-compatible.

## What free users contribute (enumerate, don't pretend it doesn't happen)
1. **Proof** — installs/usage are the social proof a funder/B2B buyer needs before signing (e.g. “N letters sent this quarter” only if the owner later opts-in to aggregate public counters — today: none are collected; use GitHub stars/issues + case studies instead).
2. **QA for the audit** — link-rot reports via issues; each issue is a free verification sweep.
3. **Word-of-mouth permits** — petitions, tenant unions, workers' groups adopt petitions + share; no paid distribution needed.
4. **Ecosystem embedding** — consumer orgs paste a “Powered by Petty” badge; readers hit the repo, become users, report links, donate trust.
Rule zero of this model: the free tier must never be crippled to force conversion. If a free user never pays, Petty still won — the letters got sent.

## The bands (flat, published, founding-locked; placeholder prices)
Owner sign-off required — these are defaults chosen today, all editable in `src/config/billing.ts`:
- **FREE, forever** — law, letters, ladder, tracker (device), 1 device. Nothing gated.
- **THE HOUSEHOLD — $9/mo · $79/yr** — 6 seats, unlimited Clockwatch, founding price locked. Wires today (dormant until links).
- **TEAM, 24 seats — $29/mo · $249/yr** *(placeholder)* — same flat math ×4; adds seats + priority on audit refreshes (reply, not SLA). For NGOs/clinics/unions.
- **ORG, 50 seats — $299/yr** *(placeholder)* — one flat annual; 50 seats + branded attribution-optional + annual link-audit refresh commission included (or a separate flat fee — owner's call).
- **ENTERPRISE — custom flat** — custom market ports (e.g. a US/GB state pack for a consumer office), co-branding, support channel. Via SECURITY.md contact path until a domain exists.
- **Patronage** *(pending owner decision)* — one-time tip / lifetime “Founding Patron” badge on-device; never features. Visitor to Petty.io leaves a blessing, not a contract.
All bands unlock the same entitlement in-app today (`household`); seats are honor-system copy — no per-seat metering exists or is planned; flat means flat.

## Revenue math at honesty scale (owner's real numbers required; examples illustrative)
Infra: $12/yr domain + Supabase free (Pro $25/mo at 100+ users) + Stripe ~2.9%+30¢/charge + Actions minutes.
With **zero users**: revenue = $0; obligations = $0/mo (free tier, GitHub free). CTA: none exists yet — that's correct, not a bug.
With **15 households ($9 × 15 = $135/mo)**: covers Supabase Pro ($25) + Stripe fees + domain; remainder funds nothing glamorous; README announcement when it activates.
With **1 ORG ($299/yr)**: ≈ 2.5 years of domain + 1 year of Pro, or funds an audit verification sweep.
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
Tiering copy lives in Vault → The Household → “FLAT — never a percentage finder's fee”.
