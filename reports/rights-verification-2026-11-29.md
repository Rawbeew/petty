# Rights & Regulator verification log — 2026-11-29

Session log for the worldwide Rights Engine pass. Build network = the egress of this workspace on this date.
"verified-200" = page loads and content confirmed. "UNREACHABLE" = every attempt failed; the failure is recorded, not retried around.

## Nigeria — federal
| Instrument/channel | Result |
|---|---|
| nerc.gov.ng | 200 — 3-step complaint route live (CCU → Consumer Forum → HQ petition); `how-do-i-make-a-complaint` deep page was 410/SPA — homepage + forum offices route used instead |
| IBEDC (ibedc.com) | 200 — but the exact live desk URL/path is not pinned; take from the site on the day of use |
| consumer.ncc.gov.ng (622 procedure) | 200 — provider ticket first, then 622; emails differ across NCC pages (`consumer@` vs `consumerportal@`) — use the one matching the thread you started |
| complaints.fccpc.gov.ng | 200 — portal loads; process detail (fees/SLA) unverified — do not state outcome times as fact |
| cbn.gov.ng | 200 — but the published complaint CONTACT page returned **404**; domestic sources disagree about a portal — named none; letter/email/phone lane documented instead (two independent 2026 secondary sources) |
| nafdac.gov.ng / son.gov.ng / ncaa.gov.ng | 200 — portals load; statute citations deliberately omitted (not read from gazette this session) |
| nesrea (Establishment Act cited) / nesrea.gov.ng | 200 — statute named (it is load-bearing and well-known); NESREA enforcement portal existence unverified |
| nicn.gov.ng | 200 — e-filing, judgments, ADR live; exclusive jurisdiction confirmed wording on site; used to upgrade the employment entry |
| ndpc.gov.ng | **403 to automation** (loads in browsers) — breached/unverifiable; NDPA 2023 exists and is cited; NDPC complaint channel labelled bot-walled, not shipped as guided |
| labour.gov.ng | **FAILED to fetch (500-class/unreachable)** — FMLE conciliation lane UNVERIFIED; NICN lane documented instead |
| oyoassembly.gov.ng | **Unreachable** — the statute that would settle Oyo tenancy/recovery-of-premises could not be read; secondary sources conflict (90 days vs 6 months notice) → entire Oyo/Oyo-state regime ships UNVERIFIED with empty legalBasis |

## Nigeria — subnational
All 36 states + FCT registered in `ngStates.ts`. Nothing state-level was printable-verified; every state entry is `unverified` with seven open questions (statute instrument, notice periods, first-instance forum, LGA desk, state electricity commission, state consumer agency, small-claims direction). A test asserts no state entry can ship with `verifiedAt` set.

## United States
| Instrument/channel | Result |
|---|---|
| ftc.gov | 200 — consumer fraud report lane live (reportfraud.ftc.gov, identitytheft.gov) |
| consumerfinance.gov/complaint/ | 200 — CFPB complaint flow verified (most companies ~15 days; 15 U.S.C. 1681i direct dispute mandatory for credit-bureau errors first) |
| FERC/FCC/CPSC/NHTSA/FDA/USDA-FSIS/FAA/PHMSA/EPA/DOL-WHD/OSHA/SEC/FDIC/NCUA/OCC/FRB/DOT-AIRCONSUMER/HUD/USPS | Listed `unverified` — not fetched this session; **none printed as actionable yet** |

## United Kingdom
| Instrument/channel | Result |
|---|---|
| legislation.gov.uk Consumer Rights Act 2015 (ukpga/2015/15) | 200 — Act contents confirmed |
| fca.org.uk/contact | 200 — FCA route = authorise firms / route consumer complaints to FOS; does not investigate individual cases |
| financial-ombudsman.org.uk | 200 — "complain to the firm first" + online form; free; firm complaint SLA referred to via FCA rules without printing a day count |
| ofgem.gov.uk (+complaints page) | **UNREACHABLE (two attempts)** — named as such; Energy Ombudsman also unreachable → GB energy lane ships UNVERIFIED/portal-only |
| ico.org.uk/make-a-complaint/ | 200 — data complaints flow + helpline 0303 123 1113 verified |
| FSCS / Trading Standards / CTSI / Ofcom / Ofwat / CMA / Energy Ombudsman | Listed `unverified` |

## European Union
| Instrument | Result |
|---|---|
| EUR-Lex — Directive 2011/83/EU (consumer rights) | 200 — current consolidated version dated 2026-09-27; ELI confirmed |
| Directive 2005/29/EC (unfair commercial practices), Reg. (EU) 2017/2394 (CPC), GDPR 2016/679 | Known-good instruments; consolidated versions on EUR-Lex — national channels still per-member-state (listed scaffold) |
| ECC-Net / SOLVIT / EDPB / ESAs | Listed `signature` tier, URLs unverified this session |

## United States state & municipal
All 50 state AGs / utility commissions / insurance departments / banking departments are represented by `pattern` entries — explicitly placeholders that must never print, with named state/city examples (NY DPS, CA CPUC, TX PUC, NYC DCWP) also unverified.

## Australia / Canada
| Instrument | Result |
|---|---|
| oaic.gov.au (+lodge-a-privacy-complaint) | 200 — organisation-first rule (30 days) + lodge flow verified |
| accc.gov.au (root + /consumers) | **HTTP 500 to automation ×2** — unverified; the UI must say "accc.gov.au blocks automated access — verify in your browser" rather than assert channels |
| AFCA | Named as OAIC-approved EDR on the oAIC page (fetched) — channel itself unverified |
| priv.gc.ca (OPC) | 200 — "Report a concern" live; PIPEDA/Privacy Act anchor confirmed |
| Competition Bureau (ised-isde.canada.ca splash) | Loads; consumer deep page unreachable 2026-11-29 — Canada competition lane unverified |
| Provincial energy boards (OEB / AUC / Régie de l'énergie Québec), CCTS, OBSI | Listed, signature tier, unverified |

## Test & gate
`scripts/rights.test.ts` passes and is now wired into `npm test`: registry completeness (≥195 markets incl. supplements), continent index integrity, NG state layer forced-unverified, catalogue id uniqueness, signature-tier breadth (≥60; actual 138), no placeholder text, https-only URLs, `verifiedAt` ⇔ live/bot-walled URL status.
`npm run lint` clean; `npm test` green; build verified below.

## Hard stop list — do NOT quote until read
Oyo State tenancy (any notice period) · ₦70,000 minimum wage (secondary-reported) · NERC compensation order (secondary-reported Oct 2026) · CBN complaint portal (404 on official site despite secondary citations) · NDPC complaint channel (403) · Ofgem complaint URL (unreachable) · NESREA enforcement portal (does not exist at a known URL) · hon. unnamed LGA desks in any Nigerian state.

## Addendum — Rights-desk pass (same date, second sitting)
- EUR-Lex Directive (EU) 2024/825 (green-transition empowerment; amends 2005/29/EC & 2011/83/EU) — In force, ELI confirmed.
- FCA how-complain (last updated 2025-05-20): firms acknowledge in 3 business days; written outcome ≤8 weeks (payment/e-money: 15 business days, final ≤35); FOS window 6 months from final response; complaint window 6 years/3 years-from-awareness. **Now printed app-side.**
- fcc.gov/consumers: complaint door live (fcc.gov/complaints). FCC consumer protection page verified today.
- LASCOPA (Lagos consumer agency): 5 independent press outlets, 2026-10-06→18 — toll-free 080 0005 2726; lasgcopa@gmail.com; @lascopa socials; scope = fake/expired/adulterated goods, unfair trade practices, poor services, ONLINE SHOPPING disputes. Press-corroborated, NOT primary — LASCOPA rung ships labelled `unverified` with the corroboration named.
- accc.gov.au: HTTP 500 to automation (root + /consumers, twice this session) — named blocked; fair-trading (state bodies) is the printed AU goods lane.
- ofgem.gov.uk + energy-ombudsman.org.uk: both UNREACHABLE — GB energy lane ships with the caveat printed in the plan, not a working link.
- labour.gov.ng: unreachable (fetch failed); NICN (nicn.gov.ng) loads — employment lane verified via the court, FMLE lane labelled unverified.
- rights gate now also enforces: issue taxonomy · ladder resolution · portals carry ≥4-step guides + scripts · no fabricated citation in letters for unverified markets (asserted: JP letter cites nothing) · Oyo notice periods never printable.

## Addendum 2 — unification, tracker, billing claim path (same date)
- Claim path: Payment Link success URL now carries session_id={CHECKOUT_SESSION_ID}; new Edge Function `claim-plan` (74 lines, mirrors stripe-webhook posture) verifies against Stripe REST, requires checkout-email == account email, writes plan='household' service-side. **Untested against a live Stripe/Supabase** — deploy checklist in-app (Vault → Activating billing) flags the two functions to deploy and the secret (STRIPE_SECRET_KEY).
- Tracker: matters verified end-to-end at the unit gate (create → file → resolve → tally; E2EE round-trip through deriveVaultKey/encryptJson/decryptJson). No network calls in that path.
- Nothing in this pass changed the verification state of any regulator. All pre-existing UNVERIFIED labels stand.
