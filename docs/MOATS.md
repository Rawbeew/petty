# Petty — moat map (honest, 2026-11-30)
Owner request: many moats, not one or two — but no fake ones. Framework: Helmer's 7 Powers + distribution, filtered through Petty doctrine. Test for every candidate: **"If a huge startup copies this feature next quarter, do we die or do we shrug?"**

## Scores (today, and why)

| Candidate moat | Type | Verdict | Copy-test |
|---|---|---|---|
| **Verified registry estate** — 220 jurisdictions · 258 regulators · statute-first ladders · dated audits · license posture per feed | Cornered resource | **BUILD — the spine** | Cheap to copy the *list*; expensive to copy the *verification*. Moat compounds with every re-audit. |
| **Evidence-vault gravity** — matters, Clockwatch record, photos, E2EE sync history | Switching cost | **BUILD — automatic** | Un-copyable; lives on user devices. Grows with usage. Watching clients walk away means re-proving their evidence chain elsewhere. |
| **Counter-positioning** — flat fee, never % of recovery, never lead-sale | Counter position | **KEEP — dogmatic** | Incumbents can't follow without burning their revenue model. Free marketing for us. |
| **Attribution distribution** — voluntary badge, letters-on-letterheads, self-host embeds for orgs/gov | Network economy / distribution | **GROW deliberately** | "Drug-dealer" pattern, legalized: first taste free forever, habit via Clockwatch/Daily Brief, referrals via community. No pixels, no track. |
| **Brand** — citation-or-silence, audit-grade | Brand | **COMPOUND via receipts** | "Verified on [date]" is a proof others won't fake (they can't audit 258 portals a year). |
| **Process power** — verify_links.py + license review + confidence tiering + reports/ | Process | **KEEP — codify** | Replicable in months; ours is documented and public, which is the point (it's the sales collateral). |
| **Gov + org relationships** — B2G/B2B pilots | Network / goodwill | **ZERO today — deliberately chase** | Moat only after signed pilots; cannot be rushed, cannot be faked. |
| **Daily Brief / streak / UI** | — | **NOT a moat** | Retention mechanics. Copied in a week. Keep shipping them, never count them. |
| **Statute text itself** | — | **NOT a moat** | Public domain etc.; verification is the scarce input, not the text. |
| **AI letter generation** | — | **NOT a moat** | Commodity. No model moat; we don't even ship LLMs in the compliance path. |
| **Crisis-as-positioning** — "governments are failing" as identity | — | **REJECTED, by owner** | Identity rooted in misfortune decays and costs trust. Petty attacks *process failures* with *procedure*, not *people* with *outrage*. |
| **Data network effects** | — | **DOES NOT EXIST (doctrine)** | "More users → better product because they feed us their case data" is impossible here by design. Saying otherwise publicly would be a lie. |

## What a bigger player cannot copy cheaply
1. The audit estate's **history** (what was dead, what was fixed, what stayed UNVERIFIED) — time is the input.
2. **Relationships with the institutions that port our embedded desks** (Lane 7) — distribution through legitimacy.
3. **The trust dividend** — "we make nothing off your case" is impossible for success-fee and lead-gen incumbents to say with a straight face.
4. **Self-host proof** — orgs run Petty air-gapped; no rival whose model needs the feed can offer that.

## The X / Grok question — what is legally usable
Owner asked: what can we strip from X/Grok algorithms and use, the way the Cloudflare playbook was extracted.

**X's recommendation algorithm is open source — AGPL-3.0** (`twitter/the-algorithm`, updated mirror at `xai-org/x-algorithm`, 2023–present; fetched 2026-11-30). AGPL-3.0 is network copyleft: run a *modified* version as a network service and you must publish its source to your users. Petty is Apache-2.0 public source; several moats (registry verification pipeline) depend on downstream self-hosters not inheriting AGPL duties. **Verdict: do not copy its code. Patterns only.** Ideas/architecture aren't copyrightable — inspect→candidate→rank→filter is free to learn from; nobody can collect royalties on understanding. It gives us: (1) confirmation that distribution is the game (they put the algo in the feed; we put one actionable brief above the app), (2) community-openness as trust (they published the algo to rebuild trust; we publish the audit estate).

**Grok**: Grok-1 (March 2024) — 314B-parameter MoE, **Apache-2.0**, weights on Hugging Face. Legally usable — including commercially. Practically useless to Petty: ~300&nbsp;GB inference, no consumer/static-app deployment, no doctrine-compatible reason to run a frontier LLM to render a citation. Grok-2 — released weights under a restrictive custom license per secondary sources (sources disagree; treat as **not usable without legal review**). Grok-3+ (incl. current flagship per Oct 2026 reporting) — closed, no weights available. **Nothing to strip; nothing to want.**

**Deliberately not done, ever:** scraping logged-in or ToS-gaited X/Grok surfaces into our models, training on user posts, fingerprinting users for targeting, cloning engagement-optimization under our name. It would be illegal (ToS + generally unlawful collection), contradicts the product's promise, and isn't a moat anyway — it's a treadmill.

**What "drug-dealer patterns" legally means for us** (it's the Cloudflare playbook with better metaphors):
- *The first dose is free* — statute engines, letters, packets: free forever. Already doctrine.
- *Tolerance builds* — Clockwatch record, Daily Brief streak, tracker history: the longer you're here, the less useful leaving is. Already shipped; not engagement-maxxing, just utility.
- *The dealer gets referrals* — badge embeds, "sent with Petty" letter lines, org self-hosts. Tracked by nothing; counted by GitHub stars, case studies, and signatures.
- **No** dark patterns: no fake scarcity, no fabricated social proof, no artificial urgency, no pay-for-placement. Those aren't growth, they're liabilities.

## Government & public-interest lane (what to sell governments that APIs can't give them)
APIs expose data; governments need *citizen-facing remedy that actually closes loops*. Petty can provide (details in docs/B2B.md Lane 7):
1. **Audit-grade link/ICA estate for an agency** — every consumer-facing URL+endpoint the agency publishes, verified live, license-checked, catalogued (Lane 1, run ON the agency itself as the client).
2. **Self-hosted Petty embeds** on agency sites — statute-first intake ("if X, the rule is Y, file here in Z minutes"), letters with the agency's letterhead, no data to us. Flat deploy + support.
3. **Caseworker training** — precedent discipline, evidence packets, follow-through (Clockwatch/tracker) for complaint-resolution units.
4. **Custom ports** — statute-first ladders for the agency's remit (consumer, energy, labour, housing) in that country's language — verification-gated, EN fallback.
5. **Aggregate-only reporting** for signed partners — counts by lane (e.g., "debt disputes citing FCA rule" × N), NEVER content, never individuals. The scope of any government "dashboard" is **read-only aggregates of opted-in counters** — no tracking of any citizen, ever. If a partner requires per-person data, the deal is dead, and we say so in the pilot agreement.

## The portfolio, in order (all flat, all checkable)
1. Lane 1 **free reference audit** of ONE market (dogfood) → publish; sales collateral, no client needed.
2. **One signed Gov/NGO pilot** (embed or audit) → case study → distribution loop.
3. **Evidence-gravity compounding** — consent-first public case studies ("142 tracked complaints closed, £118k recovered", no names) once real numbers exist.
4. **Org 25+ / Enterprise** — only when a domain + signed partner exist; scoped flat contract, Lane 4/6 shape.
5. **Localized verified letter packs** — FR/ES/DE/AR/PT, each fully statute-cited and verified, never machine-translated into law. Until each ships, EN with local regulator names everywhere (already the case) — and the `<html lang>` + letter headers stay honest EN.

## The sentence to hold
> "We will be copied on features. We won't be copied on the audit estate, the trust we're allied to, the record that follows the user's evidence, or the price model that incumbents can't adopt without suicide. There is no 'network effect' claim here and there never will be — there is compounding verification, generous distribution, and a price nobody can undercut: free for the law, flat for everything else, zero off anyone's outcome."

## The X architecture, translated (thinking, not code)
What X runs, honestly framed — and what Petty runs in its place:

| X's stage | What it does | Petty's stage | What it does | Result we seek |
|---|---|---|---|---|
| Candidate sources (in/out-of-network) | gather anything consumable | Signal sources (agency APIs + your service debrief + litigation sweep) | gather everything that could evidence harm | recall of remedy opportunities |
| Hydration | attach features to posts | Statute enrichment | attach rule/window/evidence to the situation | precision of match |
| Heavy ranker | predict engagement | Eligibility + citation gate | predict *closure*: which letter truthfully fits which statute | correct claims, fewer dead ends |
| Visibility filters | policy & safety | Safety rail | urgent medical > any complaint; irreversible on advice-of-a-doctor only | zero preventable harms |
| Serving & logging | engagement writeback | Tracker + Clockwatch + DRILL (+ debrief) | file → follow → recover; learned literacy | matters resolved; users who outgrow the desk |

**Logic:** find → empower → follow-through → graduate. Petty never optimizes for attention; it optimizes for the moment a citizen stops being a victim and starts being a party to the process. Every design decision after this table should be tested against: *does this shorten time-to-closed-remedy, or deepen trust?* If neither, cut it.

**Results to be achieved (measurable without surveilling anyone):**
1. **Matters filed → resolved** (device-local tally; consent-first case studies later).
2. **The DRILL** — daily reps banked; literacy curve per cohort.
3. **Service debrief cleared** — lanes reported → lanes followed through; "all fine" default growing (services improving or users graduating — both are wins).
4. **Verified registry coverage** — % of cataloged regulators holding dated verification vs UNVERIFIED flags.
5. **Self-sufficiency** — percentage of repeat users whose matters resolve without escalating rungs (the best legal advice is the one they didn't need twice).
We are not building a media company, a feed, or a company that must keep users ignorant to sell to them. We are building the place whose success looks like someone never needing it again — and recommending it anyway.
