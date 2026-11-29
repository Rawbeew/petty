# Government sources worth an API — and what each buys us
2026-11-30 · owner request · companion to the Black Book registry (src/data/regulators.ts)
Status vocabulary per entry: **KNOWN-GOOD** (wired or CC0/no-auth public APIs confirmed 2026-11-30 by fetch) · **UNVERIFIED** (plausible, needs source confirmation) · **LICENSE-GATE** (data fine for citizens, commercial redistribution needs clearance) · **PORTAL-ONLY** (no API found; stays guide-based). Nothing here is embedded until it passes the registry gate (legalBasis read from primary source) — this is a targeting list, not a manifest.

## Already wired (do not rewire)
openFDA ×3 · CPSC saferproducts.gov · NWS + ECCC · NYPD SODA · police.uk (stops/crimes) · FSA food alerts · Find Case Law atom (GB) · CourtListener (US case search)
registry audit verdicts + CORS preflight are held in reports/link-audit-2026-11-29.md and reports/link-audit-2026-11-26.md.

## Ready to wire (open, no auth or self-serve key, license-clean)
| Market | Source | What it unlocks | Auth/License | Status |
|---|---|---|---|---|
| US | **CFPB Consumer Complaint Database** — `consumerfinance.gov/data-research/consumer-complaints/search/api/v1/` (JSON, CC0) | The single highest-signal mirror of what Petty solves: complaint patterns by company/issue/state; cross-check trend lanes in Vault; B2G pilot proof (“N complaints/month about X — agencies should see this”) | None · CC0 | **KNOWN-GOOD** (fetched 2026-11-30) |
| US | **eCFR API** — `ecfr.gov/developers/` (JSON) | Statute text freshness check as an integrity feed: detect when a cited section changes; auto-flag revalidations needed | None for read · public domain (US statutes) | UNVERIFIED — fetch docs page first |
| US | **govinfo API** — `govinfo.gov/developers` (key via api.data.gov, free signup) | CFR/FR batch pulls for the registry refresh pipeline; licence public domain; automation-friendly | Free API key | UNVERIFIED — needs owner account |
| US | **data.gov CKAN** — `catalog.data.gov/api/3/action/*` (JSON) | Dataset discovery for new agency sources; powers verify_links.py candidate pool | None for catalog reads | UNVERIFIED |
| US | Congress.gov v3 API (api.congress.gov, free key) | Bill status for rights-layer changes; feeds litigation sweep on live statutes | Free API key | UNVERIFIED |
| GB | **gov.uk Content API** — JSON/Atom/RSS for alphagov publishing estate | Track regulator newsrooms + guidance changes without scraping; dates-only companion to Reg refresh | None · OGL | UNVERIFIED — confirm at alphagov.co.uk docs |
| GB | Companies House public data API (REST, free key) | Verify respondents exist (designations for packets); officer/company status for due-diligence lanes | Free API key · OGL | UNVERIFIED |
| CA | **Bank of Canada Valet API** — data.bank? `bankofcanada.ca/valet` (JSON, no auth) | Wage/inflation context for settlement benchmarks (PPP lane) | None · public | UNVERIFIED |
| CA | Statistics Canada WDS — `www5.statcan.gc.ca/wds` (JSON, no auth) | Average wage series for “what your recovery is worth in real terms” (honest math lane) | None · open | UNVERIFIED |
| CA | open.canada.ca CKAN — `open.canada.ca/api/action/*` | Dataset discovery for recalls/audit cadence; replaces ad-hoc scrapes | None | UNVERIFIED |
| AU | data.gov.au CKAN — `data.gov.au/api/3/action/*` | Same CKAN pattern; recall and ombudsman dataset discovery (TGA recalls, ACCC) | None · mostly CC-BY-4.0 | UNVERIFIED — endpoint and license per dataset |
| EU | **EUR-Lex CELLAR SPARQL** — `publications.europa.eu/web/cellar` (SPARQL/JSON/XML, open) | The EU law backbone: query consolidated acts (consumer, employment, product liability) by ELI/CELEX with dates; refresh the citation table programmatically | None · open | UNVERIFIED — one query to prove |
| EU | **EU Open Data Portal** — `data.europa.eu/api/hub/search/datasets/…` / Hub search API | Cross-EU regulator dataset discovery (RASFF, EASA SIB mirrors) | None · CC-BY-4.0 | UNVERIFIED |
| EU | Eurostat SDMX 2.1 — `ec.europa.eu/eurostat/api/dissemination/sdmx/2.1/data/…` (JSON-stat, no auth) | EU27 wage/price series for PPP line in every EU-desk packet; keeps the “what bucks buys” math data-fresh | None · open | UNVERIFIED |
| NG | **NBS open data** — `api.nbs.gov.ng` (key via portal signup) | Wage/inflation velocity for NG complaint math + PPP line freshness; the reference-market proof | Free key after signup | UNVERIFIED — owner action needed |
| NG | CBN statistics (cbs.cbngov.ng) — endpoint TBC | FX credibility for ₦ PPP displays; any 200-OK endpoint acceptable (not embedded verbatim) | Likely none; blocked by WAF for scripts | UNVERIFIED / BOT-WALLED historically — do not fight |
| NG | INEC / INECresult portals — no API | Elections not in scope; remains PORTAL-ONLY | n/a | PORTAL-ONLY |

## License-gated (legal use for citizens ≠ redistribution — needs written permission)
- **CanLII** (CA statutes/case law) — bot-walled to scripts; citizen reading fine, commercial embedding is license territory. Petty stays links-out only. **Do not wire.**
- **FCA register/handbook**, **ICO register** — register lookups via UI; no scripted harvest; link-out + cite only.
- **EUR-Lex is fine** — but national consolidations (BG/DE/FR statute portals) vary: check each national OJ for redistribution clause before embedding any verbatim law text; default remains letter-with-citation, not pasted statute.

## What this buys, ranked by expected moat payoff
1. **CFPB /findcaselaw/openFDA pattern → “ours is fresher than yours.”** Freshness-of-citation is a moat attribute competitors can’t buy with money — they need the same audit discipline forever. Ship CFPB wiring first; publish the comparison on the Black Book page (“every letter cites a section fetched fresh by the registry pipeline — competitors do not”).
2. **EUR-Lex CELLAR** converts the 27-desk EU layer from soft copy into a live, dated citation engine — the single biggest structural upgrade available to us.
3. **NBS** anchors the Nigerian reference desk in Nigerian data, not borrowed stats — the credibility that gets NG pilots signed.
4. eCFR/govinfo feeds turn verify_links.py from curl HEAD-checks into **citation freshness** — dead statute detection at scale.
5. Everything else = opportunistic; nothing beats the CFPB+EUR-Lex duo for dollar-per-week.

## Standing rule
UNVERIFIED rows never silently become “wired.” The gate is the same one as the registry: read the primary, record `verifiedAt`, mark honestly, or leave the mark UNVERIFIED. If a source is bot-walled, it stays a guide link (`portalGuides.ts`), not a hidden dependency.
