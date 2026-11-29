/* Petty — deterministic statutory engine. No LLM in the compliance path.
 * Simplified rules; always verify against current regulation + SDR rates before filing.
 * Sources (each independently checked 2026-11-26):
 *   US DOT — 14 CFR Part 260 (automatic refunds): § 260.2 defines the significantly-delayed-bag
 *     threshold (domestic 12h · US-international segment ≤12h: 15h · >12h: 30h);
 *     § 260.5 refunds the checked-bag fee automatically once the passenger files a
 *     Mishandled Baggage Report — no separate request is required, but no report = no trigger.
 *   US DOT — 14 CFR Part 254 (Domestic Baggage Liability): § 254.4 sets the US$4,700/passenger
 *     limit (effective 2025-01-22); § 254.6 requires periodic inflation adjustment (every 2 years,
 *     CPI) — next adjustment 2027.
 *   EU — Regulation (EC) No 261/2004, Art. 7: €250 ≤1,500km · €400 intra-Community >1,500km and
 *     other 1,500–3,500km · €600 otherwise; Art. 7(2) may halve compensation when rerouted/retimed
 *     arrival does not exceed 2/3/4h by band (Folkerts mutatis mutandis — applies to delays ≥3h on
 *     >3,500km arrivals <4h: €300).
 *   UK — UK261 (retained Reg. (EC) No 261/2004; SI 2019/278): £220 / £350 / £520 by the same bands,
 *     same 50% reduction (£110 / £175 / £260).
 *   Canada — APPR (SOR/2019-150) s. 19: minimum compensation $400/$700/$1,000 (large carrier) and
 *     $125/$250/$500 (small carrier) at 3–6h / 6–9h / ≥9h arrival delay — ONLY where the disruption
 *     is within the carrier’s control and NOT required for safety, and notice was given ≤14 days
 *     before departure (ss. 12, 13, 19). Otherwise: alternate arrangements or refund — not money.
 *   Montreal Convention 1999 — Art. 17(2) (carrier liability), Art. 22(2) (cap per passenger),
 *     Art. 31(2)-(4): written complaint within 7 days of receipt (damage; 14 days cargo) /
 *     21 days of disposal (delay); failure to complain bars the action save in case of fraud. */

export const SDR_TO_USD = 1.34; // auto-refreshed weekly by .github/workflows/sdr-refresh.yml (2 keyless public sources, cross-checked; IMF is the primary authority) — see reports/sdr-refresh-*.md
export const SDR_VERIFIED_AT = '2026-11-26'; /* last check of SDR rate + Montreal cap (1,519 SDR). Stamp is bumped by the weekly CI job, not by memory */
export const MONTREAL_CAP_SDR = 1519;
export const USD_PER_SDR_CAP = Math.round(MONTREAL_CAP_SDR * SDR_TO_USD);

export type RouteKind = 'us_domestic' | 'us_international_le12' | 'us_international_gt12' | 'eu' | 'uk' | 'ca' | 'intl';

/* ---------- US DOT 14 CFR Part 260: checked-bag FEE refund ---------- */
export function usDotFeeRefundEligible(args: { route: 'us_domestic' | 'us_international_le12' | 'us_international_gt12'; delayHours: number }): { eligible: boolean; threshold: number; rule: string } {
  const threshold = args.route === 'us_domestic' ? 12 : args.route === 'us_international_le12' ? 15 : 30;
  return {
    eligible: args.delayHours >= threshold,
    threshold,
    rule: `14 CFR § 260.5 — the airline must refund the checked-bag fee automatically once you file a Mishandled Baggage Report and the bag is delivered past ${threshold}h (${args.route === 'us_domestic' ? 'domestic' : 'intl segment ' + (args.route === 'us_international_le12' ? '≤12h: 15h' : '>12h: 30h')}; § 260.2). No separate request is needed — but no Mishandled Baggage Report, no trigger.`,
  };
}

/* ---------- US DOT / Montreal liability caps ---------- */
export function liabilityCaps() {
  return [
    { regime: 'US DOT (domestic, 14 CFR § 254.4)', cap: '$4,700 per passenger (eff. 2025-01-22)', note: '§ 254.6 requires periodic CPI adjustment (every 2 years) — next due 2027. Verify the current figure before quoting.' },
    { regime: 'Montreal 1999 (international)', cap: `${MONTREAL_CAP_SDR} SDR (~US$${USD_PER_SDR_CAP})`, note: 'Cap per passenger; SDR rate per IMF daily. 7d written notice = damage; 21d = delay.' },
  ];
}

/* ---------- EU261 / UK261 denied boarding / arrival delay ≥3h ---------- */
export type DistanceBand = 'short' | 'medium' | 'long';
export const bandOf = (km: number): DistanceBand => (km <= 1500 ? 'short' : km <= 3500 ? 'medium' : 'long');

export function eu261(distanceKm: number, intraCommunity = false): { euros: number; band: string; note: string } {
  if (distanceKm <= 1500) return { euros: 250, band: '≤ 1,500 km', note: intraCommunity ? 'Short haul, intra-Community.' : 'Short haul (Art. 7(1)(a)).' };
  if (distanceKm <= 3500) return { euros: 400, band: '1,500–3,500 km', note: intraCommunity ? 'Intra-Community > 1,500 km (Art. 7(1)(b)).' : 'Medium haul (Art. 7(1)(b)).' };
  return intraCommunity
    ? { euros: 400, band: '> 3,500 km (intra-EU)', note: 'Intra-Community flights of more than 1,500 km are capped at €400 (Art. 7(1)(b)) — distance does not move this band.' }
    : { euros: 600, band: '> 3,500 km', note: 'Long haul (Art. 7(1)(c)). Arrival delay ≥3h but <4h: 50% reduction to €300 (Art. 7(2)(c), Folkerts).' };
}

export function uk261(distanceKm: number): { pounds: number; band: string; note: string } {
  /* UK261: retained Reg. (EC) No 261/2004 as amended by SI 2019/278 — amounts converted to GBP. */
  if (distanceKm <= 1500) return { pounds: 220, band: '≤ 1,500 km', note: 'UK261 Art. 7 (SI 2019/278).' };
  if (distanceKm <= 3500) return { pounds: 350, band: '1,500–3,500 km', note: 'UK261 Art. 7 (SI 2019/278).' };
  return { pounds: 520, band: '> 3,500 km', note: 'UK261 Art. 7 (SI 2019/278). Arrival delay ≥3h but <4h: 50% reduction to £260 (Art. 7(2)).' };
}

/* Halving applies to the ACTUAL applicable amount (e.g. €400 intra-EU long-haul → €200, not €300). */
const halve = (n: number): number => Math.floor(n / 2);

/* ---------- CTA APPR (Canada), SOR/2019-150 — delay/denied compensation ----------
 * Entitlement arises ONLY when ALL of: (1) disruption within the carrier’s control,
 * (2) NOT required for safety purposes, (3) notice ≤14 days before departure (ss. 12, 13).
 * Outside control or safety-required: alternate arrangements or refund ONLY — not money. */
export function apprCompensation(hoursLate: number, carrier: 'large' | 'small' = 'large'): { cad: number | null; tier: string; note: string } {
  const note = carrier === 'large'
    ? 'Large carrier schedule (small carrier: C$125/C$250/C$500). Applies only if within control & not safety-related.'
    : 'Small carrier schedule (large carrier: C$400/C$700/C$1,000). Applies only if within control & not safety-related.';
  if (hoursLate < 3) return { cad: 0, tier: '< 3h', note: 'No minimum compensation below 3h.' };
  if (hoursLate < 6) return { cad: carrier === 'large' ? 400 : 125, tier: '3–6h', note };
  if (hoursLate < 9) return { cad: carrier === 'large' ? 700 : 250, tier: '6–9h', note };
  return { cad: carrier === 'large' ? 1000 : 500, tier: '≥ 9h', note };
}
export const apprLargeCarrier = (hoursLate: number): { cad: number | null; tier: string; note: string } => apprCompensation(hoursLate, 'large'); /* back-compat */

/* ---------- Montreal Convention written-notice windows ---------- */
export function montrealNotice(kind: 'damaged' | 'delayed'): { days: number; consequence: string } {
  const bar = 'If no written complaint is made within the time limit, NO ACTION shall lie against the carrier, save in the case of fraud on its part (Montreal Convention Art. 31(4); complaint must be in writing — Art. 31(2)-(3)). This is a bar to suing, not a mere presumption.';
  return kind === 'damaged'
    ? { days: 7, consequence: `Written complaint within 7 days of receipt of checked baggage (14 days for cargo). ${bar} Act today and send it in writing.` }
    : { days: 21, consequence: `Written complaint within 21 days of the baggage being placed at your disposal. ${bar} Send it in writing today.` };
}

/* ---------- Full luggage assessment ---------- */
export interface LuggageInput {
  route: RouteKind;
  distanceKm: number;
  delayHours: number;
  flightHours: number;
  arrivalDelayHours: number;
  interimExpensesUsd: number;
  damaged: boolean;
  delayed: boolean;
  airline: string;
  pnr: string;
  /* Optional, route-gated engines — leave unset to see honest defaults, never guessed ones */
  intraCommunity?: boolean;  /* EU261: is the flight intra-Community? (>1,500 km still = €400) */
  apprCause?: 'unknown' | 'control' | 'control_safety' | 'outside';  /* APPR s. 12/13/19 gate — 'unknown' blocks the figure; never guess it */
  apprCarrier?: 'large' | 'small';                        /* APPR schedule selector */
}

export interface LuggageAssessment {
  feeRefund: ReturnType<typeof usDotFeeRefundEligible> | null;
  euComp: { euros: number; band: string; payable: boolean; reduced50: number | null } | null;
  ukComp: { pounds: number; band: string; payable: boolean; reduced50: number | null } | null;
  apprComp: { cad: number | null; tier: string } | null;
  montreal: { capUsd: number; noticeDays: number; noticeKind: 'damaged' | 'delayed'; warning: string };
  headline: string;
  checklist: string[];
}

export function assessLuggage(i: LuggageInput): LuggageAssessment {
  const feeRefund = (i.route === 'us_domestic' || i.route === 'us_international_le12' || i.route === 'us_international_gt12')
    ? usDotFeeRefundEligible({ route: i.route, delayHours: i.delayHours })
    : null;
  const euOk = i.route === 'eu';
  const euRaw = euOk ? eu261(i.distanceKm, i.intraCommunity ?? false) : null;
  const band = bandOf(i.distanceKm);
  const payable = i.arrivalDelayHours >= 3;
  /* Art. 7(2): halve when the rerouted/final arrival does not exceed 2h/3h/4h by band.
     Once the 3h compensation threshold is met, only the long-haul band can still be halved
     (arrival ≥3h and <4h → €300). Short/medium half-windows expire before compensation vests. */
  const longHaulHalve = payable && band === 'long' && i.arrivalDelayHours < 4;
  const euComp = euRaw ? { euros: euRaw.euros, band: euRaw.band, payable, reduced50: longHaulHalve ? halve(euRaw.euros) : null } : null;
  const ukRaw = i.route === 'uk' ? uk261(i.distanceKm) : null;
  const ukComp = ukRaw ? { pounds: ukRaw.pounds, band: ukRaw.band, payable, reduced50: longHaulHalve ? halve(ukRaw.pounds) : null } : null;
  const apprBlocked = i.apprCause !== 'control';
  const apprComp = i.route === 'ca'
    ? apprBlocked
      ? { cad: null, tier: 'cause not established' }
      : (() => { const r = apprCompensation(i.arrivalDelayHours, i.apprCarrier ?? 'large'); return { cad: r.cad, tier: r.tier }; })()
    : null;
  const kind: 'damaged' | 'delayed' = i.damaged ? 'damaged' : 'delayed';
  const notice = montrealNotice(kind);
  const montreal = i.route === 'us_domestic'
    ? { capUsd: USD_PER_SDR_CAP, noticeDays: notice.days, noticeKind: kind,
        warning: 'Montreal Convention does NOT govern pure US domestic carriage — the US DOT regime does (14 CFR § 254.4 cap; § 260.5 fee refund). Report at the desk (PIR), notify the airline in writing promptly, and mind its contract-of-carriage deadlines. The 7/21-day windows below are the international rule and good hygiene — they are not a domestic statute.' }
    : { capUsd: USD_PER_SDR_CAP, noticeDays: notice.days, noticeKind: kind, warning: notice.consequence };
  const checklist = [
    'Report at baggage service desk BEFORE leaving airport — get PIR number in writing.',
    `Written notice to airline within ${notice.days} days (${kind}) — keep proof of posting.`,
    'Itemise interim purchases: toiletries, clothing, medication — keep every receipt.',
    feeRefund?.eligible ? 'Claim the checked-bag fee refund under 14 CFR § 260.5 — file the Mishandled Baggage Report at the desk (or online) FIRST; the refund is then automatic, no separate request needed.' : 'Fee-refund threshold not met — pursue Montreal/actual-expenses recovery instead.',
    euComp?.payable ? `EU261: demand €${euComp.euros} (${euComp.band}) — Reg. (EC) No 261/2004 Art. 7.${euComp.reduced50 ? ` Airline may halve to €${euComp.reduced50} (Art. 7(2)(c), arrival ≥3h and <4h past schedule) — demand the full amount; do not pre-concede.` : ''}` : '',
    ukComp?.payable ? `UK261: demand £${ukComp.pounds} (${ukComp.band}) — retained Reg. (EC) No 261/2004, SI 2019/278, Art. 7.${ukComp.reduced50 ? ` Airline may halve to £${ukComp.reduced50} (Art. 7(2)) — demand the full amount.` : ''}` : '',
    apprComp?.cad ? `CTA APPR: demand C$${apprComp.cad} (${apprComp.tier}) — SOR/2019-150 s. 19 (within carrier’s control, not safety-related, notice ≤14 days).` : (i.route === 'ca' ? 'APPR: do NOT demand compensation until the disruption is shown to be within the carrier’s control and not required for safety (notice ≤14 days pre-departure, ss. 12-13) — otherwise alternate arrangements or a refund, not money.' : ''),
    i.route === 'us_domestic'
      ? 'Cap: US$4,700 per passenger (14 CFR § 254.4, eff. 2025-01-22) — adjusted every 2 years under § 254.6.'
      : `Cap: Montreal ${MONTREAL_CAP_SDR} SDR (~US$${USD_PER_SDR_CAP}) per passenger — file within 2 years of arrival.`,
    'If refused: escalate to DOT Aviation Consumer Protection (US) / CAA (UK) / CTA (CA) / NEB equivalent, then small-claims.',
  ].filter(Boolean);
  const headline = feeRefund?.eligible
    ? `Past ${feeRefund.threshold}h — file the Mishandled Baggage Report; the fee refund is then automatic (14 CFR § 260.5).`
    : euComp?.payable
      ? `EU261 likely entitles you to €${euComp.euros}.`
      : ukComp?.payable
        ? `UK261 likely entitles you to £${ukComp.pounds}.`
        : i.route === 'us_domestic'
          ? 'US domestic — file the PIR/MBR at the desk and demand under 14 CFR § 254.4; mind the desk deadline.'
          : `Montreal caps recovery at ~US$${USD_PER_SDR_CAP}; act within ${notice.days} days.`;
  return { feeRefund, euComp, ukComp, apprComp, montreal, headline, checklist };
}

/* ---------- Demand letter (slots only; never raw PII into any model) ---------- */
export function luggageLetter(i: LuggageInput & { passengerName: string; flightNo: string; bagTag: string; address: string }): string {
  const a = assessLuggage(i);
  return [
    new Date().toISOString().slice(0, 10),
    ``,
    `${i.airline} — Customer Relations / Baggage Claims`,
    `Re: Delayed/damaged checked baggage — ${i.passengerName} · PNR ${i.pnr} · Flight ${i.flightNo} · Bag tag ${i.bagTag}`,
    ``,
    `To whom it concerns,`,
    ``,
    `I demand (1) a full refund of checked-bag fees and (2) compensation/reimbursement for costs and losses under applicable law:`,
    i.route.startsWith('us_') ? `- US DOT — 14 CFR § 260.5: refund of the checked-bag fee, automatic once I file the Mishandled Baggage Report (12h domestic / 15h intl segment ≤12h / 30h otherwise; § 260.2). Domestic liability cap US$4,700 per passenger (14 CFR § 254.4, eff. 2025-01-22; periodic CPI adjustment under § 254.6).` : '',
    i.route === 'eu' ? `- Regulation (EC) No 261/2004, Art. 7 — fixed compensation €250 / €400 / €600 by distance band (intra-Community > 1,500 km = €400); 50% reduction possible only in narrow retiming windows (Art. 7(2)).` : '',
    i.route === 'uk' ? `- UK261 (retained Regulation (EC) No 261/2004 as amended by SI 2019/278) — Art. 7 fixed compensation £220 / £350 / £520 by distance band.` : '',
    i.route === 'ca' ? `- CTA Air Passenger Protection Regulations (SOR/2019-150), s. 19 — minimum compensation C$400 / C$700 / C$1,000 (large carrier; C$125 / C$250 / C$500 small carrier), only for a disruption within the carrier’s control and not required for safety, notified ≤14 days before departure. Cause: ${i.apprCause ?? 'NOT ESTABLISHED — state it only if true; if the cause was safety-related or outside the carrier’s control, this claim is for rebooking or a refund, not compensation.'}` : '',
    i.route !== 'us_domestic' ? `- Montreal Convention 1999 — Art. 17(2), 19, 22(2); cap ${MONTREAL_CAP_SDR} SDR; written notice within 7/21 days (Art. 31); claim within 2 years.` : '',
    ``,
    `Assessment: ${a.headline}`,
    `Interim expenses incurred: US$${i.interimExpensesUsd.toFixed(2)} (receipts enclosed/available).`,
    ``,
    `Please confirm the fee refund and provide your claim reference within 14 calendar days. Failure to respond will proceed to the competent regulator (DOT Aviation Consumer Protection / CAA / CTA) and, if necessary, small-claims court.`,
    ``,
    `Yours faithfully,`,
    i.passengerName,
    i.address,
  ].filter(Boolean).join('\n');
}

/* ---------- Unclaimed-money permutation builder ---------- */
const COMMON_SWAPS: [RegExp, string][] = [
  [/i{2,}/g, 'i'], [/e{2,}/g, 'e'], [/o{2,}/g, 'o'], [/y/g, 'i'], [/ph/g, 'f'], [/ck/g, 'k'],
];
export function namePermutations(first: string, last: string, maiden?: string): string[] {
  const out = new Set<string>();
  const caps = (s: string) => s.trim().replace(/\s+/g, ' ');
  const F = caps(first), L = caps(last), M = maiden ? caps(maiden) : '';
  const add = (s: string) => { const t = s.trim(); if (t) out.add(t); };
  add(`${F} ${L}`); add(`${L}, ${F}`); add(`${F[0]}. ${L}`); add(`${F} ${L[0]}.`);
  add(`${F}${L}`); add(`${F[0]}${L}`); add(`${F}-${L}`); add(`${F} ${L.split(' ')[0]}`);
  const bases = [F, L, M].filter(Boolean);
  for (const b of bases) for (const [re, rep] of COMMON_SWAPS) add(b.replace(re, rep));
  if (M) {
    add(`${F} ${M}`); add(`${M} ${F}`); add(`${M}, ${F}`); add(`${F[0]}. ${M[0]}. ${L}`);
    add(`${F} ${M} ${L}`); add(`${M}-${L} ${F}`);
  }
  // phonetic buckets (classic)
  const phon = (s: string) => s.toLowerCase().replace(/ph/g, 'f').replace(/c([eiy])/g, 's$1').replace(/ee/g, 'e');
  add(`${phon(F)} ${phon(L)}`); add(`${phon(L)} ${phon(F)}`);
  return [...out].slice(0, 32);
}

export function addressPermutations(street: string, city: string, zip: string): string[] {
  const out = new Set<string>();
  const s = street.trim().replace(/\s+/g, ' ');
  const variants = [s, s.replace(/Street/i, 'St'), s.replace(/\bSt\b\.?/i, 'Street'), s.replace(/Avenue/i, 'Ave'), s.replace(/\bAve\b\.?/i, 'Avenue'), s.replace(/Road/i, 'Rd'), s.replace(/Apartment/i, 'Apt'), s.replace(/\bApt\b\.?/i, 'Apartment'), s.replace(/Suite/i, 'Ste'), s.replace(/\d+/g, (m) => m)];
  for (const v of variants) { out.add(`${v}, ${city} ${zip}`); out.add(`${v}, ${city}`); }
  return [...out].slice(0, 16);
}

export interface ClaimTarget { name: string; url: string; covers: string; market: 'US' | 'UK' | 'CA' | 'AU' | 'GL' }
export function claimTargets(markets: string[]): ClaimTarget[] {
  const all: ClaimTarget[] = [
    { name: 'MissingMoney (state treasurers, US)', url: 'https://www.missingmoney.com', covers: 'Forgotten bank accounts, deposits, securities, refunds', market: 'US' },
    { name: 'TreasuryDirect — Treasury Hunt', url: 'https://www.treasurydirect.gov/savings-bonds/treasury-hunt/', covers: 'Matured US savings bonds, bearer securities', market: 'US' },
    { name: 'US Courts — Unclaimed Funds (UCF)', url: 'https://www.uscourts.gov/court-programs/bankruptcy/unclaimed-funds-bankruptcy', covers: 'Restitution & unclaimed judgments', market: 'US' },
    { name: 'Bona Vacantia division (UK Gov)', url: 'https://www.gov.uk/government/organisations/bona-vacantia', covers: 'Estates & dissolved/dormant assets (England & Wales)', market: 'UK' },
    { name: 'MyLostAccount', url: 'https://www.mylostaccount.org.uk', covers: 'UK lost bank/building society/NS&I accounts', market: 'UK' },
    { name: 'Bank of Canada — unclaimed balances', url: 'https://www.unclaimedproperties.bankofcanada.ca/', covers: 'Dormant bank balances (10+ yrs)', market: 'CA' },
    { name: 'BC Unclaimed Property Society', url: 'https://unclaimedproperty.ca', covers: 'BC dormant businesses & bank property', market: 'CA' },
    { name: 'ASIC MoneySmart — unclaimed money', url: 'https://moneysmart.gov.au/find-unclaimed-money', covers: 'Bank/life/super/securities (AU federal)', market: 'AU' },
  ];
  return all.filter(t => markets.includes(t.market));
}
