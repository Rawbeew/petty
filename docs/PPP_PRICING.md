# PPP pricing — the honest shape (2026-11-30)
Owner brief: “Apply what bucks is to an American to every country on our list, hook ppp onto browser language + location access + time, zero VPN allowed.”

What the brief is really asking: **make $8.88 mean the same effort of labour in every country, without fingerprinting anyone.** Here is the honest implementation — what exists, what doesn’t, what will.

## The detection stack (what the app may use, in order)
1. **Browser language → launch desk** (`detectPackCode` in App.tsx; e.g. `de-DE` → EU desk). Courteous, um-parsed once, remembered in `petty.pack`. Ships today.
2. **Pack data carries ICP factors** (`packs.ts`) — reference only, same vintage World Bank table, US = 1.000:
   US 1.00 · GB 0.68 · CA 1.17 · AU 1.40 · EU ≈0.65 (FR 0.67 / IT 0.61 / ES 0.60) · NG ≈ 176.33 (₦ per int$, 2024). Verify at ICP before publishing further; UNVERIFIED by default until then.
3. **Optional, never stored:** `navigator.geolocation` with explicit browser permission refines desk suggestion (e.g. user in Lagos with `en-GB` gets offered NG resources) — it is read once, used for routing, never persisted, never transmitted. NOT IMPLEMENTED YET — needs user consent UX; tracked, not silent.
4. **Time** (`Date`) — drives Daily Brief/Drill rotation, not location. Included in the brief stack because it costs nothing and fingerprints less.
5. **No third-party geo-IP. No IP vendors, no fingerprinting libs, no VPN lists.** They are paid snitches with maintenance debt and they violate the product’s reason to exist.

## The two prices (and the uncomfortable truth about checkout)
- **Reference (all builds today):** the vault shows “≈ {local currency at PPP parity}” computed with `Intl.NumberFormat` — informational only. Nobody is charged anything at this line.
- **Checkout rail (when Stripe links exist):** **Adaptive Pricing is on by default in Stripe Payment Links** — presentment currency follows the buyer’s location at the Stripe-hosted page; FX settle, 24h lock, ~2–4% conversion fee borne by shopper (docs.stripe.com/payment-links). That is an FX price, not PPP — a Lagos shopper on a US-settled link sees the USD amount converted, not the PPP-true "local effort" number. Agreed and unavoidable at launch: FX everywhere first.
- **True PPP (phase 2, when a domain + account exist):** create one Price per currency with `currency_options` fixed to ICP-derived levels (US $8.88 · GB £5.95 · CA C$10.40 · AU A$12.45 · EUR €5.75 · ₦ 1,566), exposed as locale links the app selects via the same courteous language→desk mapping. Stripe charges the shown local price; we absorb the spread. Never per-user computation; flat forever.

## "Zero VPN allowed" — what is actually possible
- **No browser can detect a VPN.** Any library claiming to is fiction — they infer from WebRTC leaks (broken, leaks real IP patterns — we won’t), ISP pattern lists (stale, libel-adjacent), or latency heuristics (fan fiction). Zero of these ship.
- **Enforcement happens where it actually lives:** the payment rail. Stripe’s presentment follows the card/bank country and IP signals; local-currency payment methods (iDEAL, SEPA, Alipay, WeChat Pay) require local rails to transact, so the price follows the banking relationship, not the browser map.
- A VPN buyer gets the **FX** price, not the PPP price (once phase 2 ships) — honest, legal, boring. No blocking, no accusations, no dark patterns. PPP is a courtesy tier for local wages, not an anti-fraud arms race.
- Legal safety: geographic price differentiation is ordinary practice (Netflix/Steam/games). Unlawful discrimination is by protected class of the person, not by address or language — we differentiate by **place**, never by who they are, and that is stated here and in Terms.

## The one caveat we will never remove from the PPP line
World Bank ICP factors move once a year and lag reality in high-inflation economies (see NG: 176.33 (2024) vs ₦/USD ≈ 1,500+). Values here are **reference mirrors, not price lists** — actual charges reconcile at the Stripe page. If the owner publishes NG-specific Stripe prices, set them per printed monthly memo with verify-at-source and revisit quarterly.

## TL;DR for the owner
- Today: detection = language+time; PPP shows as a "what it feels like locally" line; checkout (when live) = Adaptive Pricing FX by default; no VPN theater.
- Phase 2 (post-domain): locale Payment Links with ICP-fixed prices for NG/GB/CA/AU/EU using the same courteous detection; no geo-IP vendors ever.
- Nothing about this is discriminatory; nothing about it fingerprints the person. The cheapest privacy is not collecting.
