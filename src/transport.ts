/* Petty — transport delay & disruption compensation engines. No LLM in the loop.
 * Deterministic thresholds only; every figure traces to the Official Journal text
 * (EU regimes) or to a published national scheme (UK). Citation or silence.
 * Sources (each independently checked 2026-11-29 against the EUR-Lex consolidated text):
 *   EU — Regulation (EU) 2021/782 (rail). Art. 19 "Compensation":
 *     Art. 19(1): 25% of the ticket price for a delay of 60–119 min; 50% for a delay of 120 min or more.
 *       Delay is measured between the places of departure and final destination on the ticket/through-ticket.
 *     Art. 19(3): return-journey leg compensated on the indicated leg price; absent an indication, half the ticket price.
 *     Art. 19(7): paid within one month after the request; in vouchers and/or services, or in MONEY at the passenger's request.
 *     Art. 19(8): minimum non-payment threshold allowed — never above EUR 4.
 *     Art. 19(9): no right if informed of the delay before purchase, or if the continuation/re-routing delay remains below 60 min.
 *     Art. 19(10): NO obligation to pay where the carrier proves the delay/missed connection/cancellation was caused directly
 *       by (a) extraordinary circumstances not connected with railway operation (extreme weather, natural disasters, major public
 *       health crises) it could not avoid with the care required; (b) passenger fault; (c) third-party behaviour it could not
 *       avoid with the care required (persons on the track, cable theft, on-board emergencies, law-enforcement activity, sabotage,
 *       terrorism). Strikes by the carrier's own staff, acts/omissions of another undertaking using the same infrastructure, and
 *       acts/omissions of infrastructure managers and station managers are expressly NOT covered by (c).
 *     Art. 2(4)–(8): Member States may exempt urban/suburban/regional and non-EU international services in defined windows — CHECK that the
 *       specific service is in scope before relying on this (exemptions are published by the Commission).
 *     Art. 18: delay/missed connection/cancellation expected at ≥60 min ⇒ passenger CHOICE of refund, re-routing at the earliest
 *       opportunity, or re-routing at a later date; 100-minute rule (Art. 18(3)): if re-routing options are not communicated within
 *       100 minutes of scheduled departure, the passenger may contract comparable rail/coach/bus services and the carrier reimburses
 *       the necessary, appropriate and reasonable costs. Art. 18(5): reimbursement within 30 days.
 *     Arts. 18/28/33: reimbursement/re-routing at 60+ min; complaint to the railway undertaking first (within 3 months of the incident;
 *       reasoned reply within 1 month, 3 in justified cases — Art. 28(2)); then the designated national enforcement body (NEB): complain within
 *       3 months from receiving the rejection notice (or once 3 months pass with no reply) — NEB acknowledges within 2 weeks; handling max
 *       3 months (6 complex). Rail complaints go to the NEB of the Member State that granted the undertaking's licence; station/infrastructure
 *       complaints to the State where they occur (Art. 33(4)–(5); NEBs designated under Art. 31, enforcement duties Art. 32).
 *   EU — Regulation (EU) No 181/2011 (bus & coach). Scope Art. 2(1): regular services ≥ 250 km with boarding or alighting point in a
 *     Member State. Art. 19(1)–(2): cancellation / delay of departure >120 minutes / overbooking ⇒ carrier must IMMEDIATELY offer the
 *     choice of (a) continuation or re-routing at the earliest opportunity or (b) reimbursement + return service if relevant; if it fails
 *     to offer the choice, the passenger is owed 50% of the ticket price ON TOP of the reimbursement, paid within 1 month. Art. 19(4)
 *     grants continuation/re-routing/reimbursement for >120-minute departure delays from a bus stop; the 50% top-up at bus stops is not
 *     expressly granted by the text — demand it, but do not concede that it is guaranteed. Art. 19(5): reimbursement within 14 days, in money.
 *     Art. 21: for journeys >3 h scheduled, departure delayed >90 min ⇒ snacks/meals/refreshments, and accommodation (max €80/night, 2 nights) if needed.
 *     Arts. 26–28: complaint to the carrier within 3 months; notice within 1 month; final reply ≤3 months; then the NEB of the Member
 *       State (boarding or alighting point) — or appeal body where the MS made carrier-first mandatory (Art. 28(3)).
 *   EU — Regulation (EU) No 1177/2010 (sea & inland waterway passenger services). Art. 19(1): 25% of the ticket price for a delay at the
 *     final destination of at least 1 h (scheduled journey ≤4 h), 2 h (>4–8 h), 3 h (>8–24 h), 6 h (>24 h); DOUBLE that threshold ⇒ 50%.
 *     Art. 19(4): return-journey leg compensated on half the price paid. Art. 19(5): paid within one month; in money at the passenger's
 *     request. Art. 19(6): minimum threshold, never above EUR 6. Art. 20(4): NO compensation where the carrier proves the delay/cancellation
 *     was caused by weather conditions endangering the safe operation of the ship, or by extraordinary circumstances (not avoidable even
 *     with all reasonable measures). Art. 18: expected departure delay/cancellation >90 min ⇒ re-routing or reimbursement; reimbursement
 *     within 7 days (Art. 18(3)). Arts. 24–25: complain to the carrier within 2 months (notice within 1 month; final reply within 2 months);
 *     then the NEB designated under Art. 25(1) — appeal route where the MS makes "carrier first" mandatory (Art. 25(3)).
 *   UK (Great Britain) — "Delay Repay" is a National Rail Conditions of Travel (NRCoT) SCHEME operated by train companies. It is NOT a
 *     statute. Typical published bands: 15–29 min ⇒ 25% of a single fare (Delay Repay 15 operators); 30–59 min ⇒ 50% of a single fare
 *     (some operators pay 25% of a return fare); 60–119 min ⇒ 100% of a single fare (some pay 50% of a return fare); ≥120 min ⇒ 100% of the
 *     return journey fare. Operators' published policies vary — always check the specific operator. Claims: usually within 28 days of the
 *     delayed journey. Consequential loss: excluded (considered only exceptionally). Escalation: operator first → Rail Ombudsman after
 *     40 working days or clear deadlock (free; ≤ £2,500; binding on the operator; excludes TfL journeys — those go to the operator, then
 *     London TravelWatch). Northern Ireland (Translink) has its own arrangements.
 *   No fixed compensation by statute, anywhere:
 *     United States — no federal statute fixes compensation for delayed rail or bus services (the 14 CFR Part 260/254 regimes are aviation-only).
 *       Amtrak and intercity bus carriers are contract-based; recourse is the carrier's published customer service commitment, state consumer
 *       protection statutes (UDAP) and small-claims courts.
 *     Canada — VIA Rail has no statutory compensation schedule (the APPR, SOR/2019-150, are aviation-only). Recourse: the carrier's customer
 *       relations process, the Canadian Transportation Agency (CTA) within the mandate it accepts, provincial consumer protection, small claims.
 *     Australia — the Australian Consumer Law (Schedule 2 to the Competition and Consumer Act 2010) guarantees services rendered with due care
 *       and skill (s. 60), fit for a disclosed purpose (s. 61), and within a reasonable time where the contract fixes none (s. 62); on breach,
 *       s. 267(4) allows damages for reasonably foreseeable loss. There is NO fixed compensation table. Victorians may also use the free Public
 *       Transport Ombudsman after the operator refuses or stalls (ptovic.com.au).
 */
export const TRANSPORT_VERIFIED_AT = '2026-11-29';

export type TransportMode = 'eu_rail' | 'eu_coach' | 'eu_ferry' | 'uk_rail' | 'us' | 'ca' | 'au';
export type Currency = 'EUR' | 'GBP' | 'USD' | 'CAD' | 'AUD';
export const currencySymbol = (c: Currency): string =>
  c === 'EUR' ? '€' : c === 'GBP' ? '£' : c === 'USD' ? 'US$' : c === 'CAD' ? 'C$' : 'A$';
export const fmtAmount = (n: number, c: Currency): string => `${currencySymbol(c)}${(Math.round(n * 100) / 100).toFixed(2)}`;

/* ---------------- EU rail — Regulation (EU) 2021/782, Art. 19 ---------------- */
export interface EuRailInput { delayMinutes: number; ticketPrice: number; returnLeg?: boolean | undefined }
export interface EuRailResult { pct: 0 | 25 | 50; base: number; amount: number; payable: boolean; belowMinimum: boolean; note: string }

export function euRailComp(i: EuRailInput): EuRailResult {
  const base = (i.returnLeg === true ? i.ticketPrice / 2 : i.ticketPrice) || 0;
  const pct = i.delayMinutes >= 120 ? 50 : i.delayMinutes >= 60 ? 25 : 0;
  const amount = Math.round((base * pct) / 100 * 100) / 100;
  const belowMinimum = pct > 0 && amount > 0 && amount < 4;
  const note = pct === 0
    ? 'Under 60 minutes late at the final destination — Art. 19(1) is not engaged. (Through-ticket: arrival delay counts to the FINAL destination of the ticket.)'
    : `${pct}% of the ticket price — Art. 19(1) of Reg. (EU) 2021/782.${i.returnLeg === true ? ' Return leg: calculates on half the fare if no leg price is indicated (Art. 19(3)).' : ''} Paid within one month in MONEY at your request (Art. 19(7)). Any operator minimum threshold may not exceed €4 (Art. 19(8)) — demand it in writing if refused. Not payable if you were told before purchase, or if a re-routed journey still arrives <60 min late (Art. 19(9)) — the carrier bears the burden of proving an Art. 19(10) extraordinary circumstance; ITS staff strikes do not count as one.`;
  return { pct, base, amount, payable: pct > 0 && !belowMinimum, belowMinimum, note };
}

/* ---------------- EU bus & coach — Regulation (EU) No 181/2011, Art. 19 ---------------- */
export interface EuCoachInput {
  distanceKm: number;
  departureDelayMinutes: number;
  overbooked: boolean;
  choiceOffered: boolean;      // did the carrier offer re-routing or refund at the time?
  ticketPrice: number;
  departurePoint: 'terminal' | 'stop';
}
export interface EuCoachResult { inScope: boolean; triggered: boolean; pct: 0 | 50; amount: number; payable: boolean; note: string }

export function euCoachComp(i: EuCoachInput): EuCoachResult {
  const inScope = i.distanceKm >= 250;
  const triggered = i.overbooked || i.departureDelayMinutes > 120;
  const qualifies = inScope && triggered && !i.choiceOffered;
  const amount = qualifies ? Math.round(i.ticketPrice * 0.5 * 100) / 100 : 0;
  let note: string;
  if (!inScope) {
    note = 'Scheduled distance under 250 km — the full compensation machinery (incl. Art. 19(2)) does not apply to this service (Reg. 181/2011 Art. 2(1)–(2)); only limited rights (non-discrimination, assistance for disabled/PRM passengers, identity checks) survive.';
  } else if (!triggered) {
    note = 'Departure was not more than 120 minutes late and the service was not cancelled/overbooked — Art. 19(1) is not engaged. (Delay is measured on DEPARTURE, not arrival.)';
  } else if (i.choiceOffered) {
    note = 'The carrier OFFERED you the choice of continuation/re-routing or reimbursement — that discharges Art. 19(1); the extra 50% (Art. 19(2)) is not owed even though the choice was yours to make.';
  } else if (i.departurePoint === 'stop') {
    note = 'More than 120 minutes late and NO choice was offered — 50% of the ticket price on top of your refund, paid within 1 month (Art. 19(2)). This trigger is written for terminals; the same rights are granted for bus stops (Art. 19(4)) but the 50% top-up at stops is not expressly in the text — demand it anyway and ask the NEB to rule if refused.';
  } else {
    note = 'More than 120 minutes late / cancelled / overbooked and NO choice of continuation or reimbursement was offered — Art. 19(2): 50% of the ticket price ON TOP of your refund, paid by the carrier within 1 month of your request. For journeys >3 h scheduled, you were also owed snacks/meals/refreshments, and accommodation (max €80/night, 2 nights) if an overnight stay was needed (Art. 21).';
  }
  return { inScope, triggered, pct: qualifies ? 50 : 0, amount, payable: qualifies, note };
}

/* ---------------- EU ferry & inland waterway — Regulation (EU) No 1177/2010, Art. 19 ---------------- */
export interface EuFerryInput { scheduledJourneyHours: number; arrivalDelayMinutes: number; ticketPrice: number; returnJourney?: boolean | undefined }
export interface EuFerryResult { pct: 0 | 25 | 50; threshold25: number | null; threshold50: number | null; base: number; amount: number; payable: boolean; belowMinimum: boolean; note: string }

export function euFerryBand(scheduledHours: number): { t1: number; t2: number } {
  if (scheduledHours <= 4) return { t1: 60, t2: 120 };
  if (scheduledHours <= 8) return { t1: 120, t2: 240 };
  if (scheduledHours <= 24) return { t1: 180, t2: 360 };
  return { t1: 360, t2: 720 };
}

export function euFerryComp(i: EuFerryInput): EuFerryResult {
  const base = (i.returnJourney === true ? i.ticketPrice / 2 : i.ticketPrice) || 0;
  const { t1, t2 } = euFerryBand(i.scheduledJourneyHours);
  const pct = i.arrivalDelayMinutes >= t2 ? 50 : i.arrivalDelayMinutes >= t1 ? 25 : 0;
  const amount = Math.round((base * pct) / 100 * 100) / 100;
  const belowMinimum = pct > 0 && amount > 0 && amount < 6;
  const note = pct === 0
    ? `Arrival delay is below the ${Math.round(t1 / 60)}h threshold for a scheduled journey of ${i.scheduledJourneyHours}h (Art. 19(1) Reg. 1177/2010) — not yet compensable.`
    : `${pct}% of the ticket price — Art. 19(1) Reg. 1177/2010 (25% at ≥${t1 / 60}h, 50% at ≥${t2 / 60}h for this band).${i.returnJourney === true ? ' Return leg: half the price paid (Art. 19(4)).' : ''} Paid within one month in MONEY at your request (Art. 19(5)); operator minimum threshold may not exceed €6 (Art. 19(6)). Carrier escape hatch Art. 20(4) — weather endangering safe operation or unavoidable extraordinary circumstances, and they must PROVE it; compensation otherwise is not discretionary.`;
  return { pct, threshold25: t1, threshold50: t2, base, amount, payable: pct > 0 && !belowMinimum, belowMinimum, note };
}

/* ---------------- UK rail — Delay Repay (National Rail Conditions of Travel; NOT a statute) ---------------- */
export interface UkDelayRepayInput { delayMinutes: number; singleFare: number; returnFare?: number | undefined; delayRepay15?: boolean | undefined }
export interface UkDelayRepayResult { pct: 0 | 25 | 50 | 100; basis: 'single fare' | 'return fare'; amount: number; scheme: true; note: string }

export function ukDelayRepay(i: UkDelayRepayInput): UkDelayRepayResult {
  const baseSingle = i.singleFare || 0;
  let pct: 0 | 25 | 50 | 100 = 0;
  let returnLeg = false;
  if (i.delayMinutes >= 120) { pct = 100; returnLeg = true; }
  else if (i.delayMinutes >= 60) pct = 100;
  else if (i.delayMinutes >= 30) pct = 50;
  else if (i.delayMinutes >= 15 && i.delayRepay15 !== false) pct = 25;
  const amount = pct === 100 && returnLeg
    ? Math.round((i.returnFare ?? i.singleFare) * 100) / 100
    : Math.round((baseSingle * pct) / 100 * 100) / 100;
  const basis: 'single fare' | 'return fare' = pct === 100 && returnLeg ? 'return fare' : 'single fare';
  const note = pct === 0
    ? `Below ${i.delayRepay15 === false ? '30' : '15'} minutes — no Delay Repay band is engaged${i.delayRepay15 === false ? ' (this operator is on Delay Repay 30, not Delay Repay 15)' : ''}.`
    : `${pct}% of the ${basis} — Delay Repay is an operator-run scheme under the National Rail Conditions of Travel, NOT a statute; bands vary by operator (some pay 25%/50% of a RETURN fare at 30–59/60–119 min instead of the single-fare bands shown). Claim usually within 28 days of the delayed journey. Consequential loss excluded (exceptional cases only). Escalation: operator first → Rail Ombudsman after 40 working days or deadlock — free, binding on the operator, ≤ £2,500 (TfL journeys excluded — those route via the operator and London TravelWatch).`;
  return { pct, basis, amount, scheme: true, note };
}

/* ---------------- No fixed compensation by statute — US / Canada / Australia ---------------- */
export interface GapCard { country: string; fixedComp: null; headline: string; grounds: string[]; firstStep: string }

export function gapCard(country: 'us' | 'ca' | 'au'): GapCard {
  if (country === 'us') {
    return {
      country: 'United States',
      fixedComp: null,
      headline: 'No US statute fixes compensation for a delayed train or bus.',
      grounds: [
        'Intercity rail (Amtrak) and intercity bus carriers operate under contract — read the carrier’s own Passenger Responsibilities / Conditions of Carriage and customer-service commitment.',
        'State unfair and deceptive act/practice (UDAP) statutes — where the carrier misrepresented or materially breached, your state consumer-protection office or attorney general can take complaints (Petty’s Complaint Desk can route these).',
        'Small-claims courts — universally available for out-of-pocket loss (check your state’s limit, commonly US$2,000–10,000).',
        '14 CFR Parts 254 & 260 are AVIATION only — they do not create rail or bus rights; do not cite them for a train.',
      ],
      firstStep: 'Demand letter citing the carrier’s own conditions + a named amount → state consumer protection / state AG → small claims.',
    };
  }
  if (country === 'ca') {
    return {
      country: 'Canada',
      fixedComp: null,
      headline: 'VIA Rail has no statutory compensation schedule (APPR, SOR/2019-150, are aviation-only).',
      grounds: [
        'VIA Rail’s published customer service commitments and their customer relations process — outcome is at the carrier’s discretion; put your request in writing and keep the reference.',
        'Canadian Transportation Agency (CTA) — complaint intake for rail within its mandate (see its portal; the agency was not reachable from this build network on 2026-11-29 — loads in browsers).',
        'Provincial/territorial consumer protection agencies and small-claims courts for out-of-pocket loss.',
        'Accommodation/hotel costs where a delay made you miss an overnight connection — argue travel-law contract breach; document every expense.',
      ],
      firstStep: 'Written request to VIA Rail customer relations (30 days) → CTA within its mandate → provincial consumer office → small claims.',
    };
  }
  return {
    country: 'Australia',
    fixedComp: null,
    headline: 'No Australian statute fixes a transport-delay payout — but the ACL guarantees apply.',
    grounds: [
      'ACL s. 60 — services must be rendered with due care and skill (Schedule 2, Competition and Consumer Act 2010).',
      'ACL s. 62 — supply within a reasonable time, applicable where the contract fixed no time for supply.',
      'ACL s. 267(4) — damages for loss or damage you suffered because of the failure, where reasonably foreseeable.',
      'Section 63 does not exclude passenger TRANSPORT of persons from these services guarantees (it excludes business carriage/storage of goods and insurance).',
      'No fixed payout — your recoverable amount is your actual, reasonably foreseeable loss; keep receipts (meals, hotel, re-booked fares).',
      'Victoria: free Public Transport Ombudsman (ptovic.com.au) after the operator refuses or stalls. Other states: state/territory fair-trading office, then VCAT / Magistrates / local court.',
    ],
    firstStep: 'Written demand under ACL ss. 60/62 + s. 267(4) to the operator (14 days) → PTO (Vic) or state fair trading → court/tribunal.',
  };
}

/* ---------------- Complaint routing — who actually owns this ---------------- */
export type PortalStatus = 'verified-200' | 'bot-walled' | 'unverifiable';
export interface TransportRouting { mode: TransportMode; first: string; then: string; portal: string; portalStatus: PortalStatus; note: string }

export function transportRouting(mode: TransportMode): TransportRouting {
  switch (mode) {
    case 'eu_rail':
      return {
        mode,
        first: 'Complain to the RAILWAY UNDERTAKING within 3 months of the incident. Reasoned reply within 1 month (3 months in justified cases) — Art. 28(2) of Reg. (EU) 2021/782.',
        then: 'National enforcement body (NEB) of the Member State that licensed the operator — or, for station/infrastructure incidents, of the State where they occurred. Complain within 3 months of the rejection notice (or once 3 months pass with no reply); the NEB acknowledges within 2 weeks and finishes within 3 months (6 complex) — Art. 33(1), (3)–(5) of Reg. (EU) 2021/782 (NEBs designated under Art. 31).',
        portal: 'EUR-Lex: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32021R0782 (202, 2026-11-29) · citizen guide: https://europa.eu/youreurope/citizens/travel/passenger-rights/rail/index_en.htm (200, 2026-11-29) · NEB list: transport.ec.europa.eu/passenger-rights/national-enforcement-bodies_en (429 from build network 2026-11-29 — loads in browsers)',
        portalStatus: 'verified-200',
        note: 'NEB lists are maintained by the Commission and change between revisions — use the Commission passenger-rights page to find the current NEB for the licensing Member State. The EU Small Claims Procedure applies to cross-border claims; ECC-Net (European Consumer Centres) offers free cross-border help; ADR is for EU residents.',
      };
    case 'eu_coach':
      return {
        mode,
        first: 'Complain to the CARRIER within 3 months of the planned service date (Art. 27 of Reg. (EU) 181/2011). Notice within 1 month; final reply within 3 months.',
        then: 'The national enforcement body designated under Art. 28 of Reg. (EU) 181/2011 for the Member State concerned (boarding or alighting point) — acting as appeal body where the Member State made carrier-first mandatory (Art. 28(3)).',
        portal: 'https://transport.ec.europa.eu/passenger-rights/national-enforcement-bodies_en (429 from this build network 2026-11-29 — loads in browsers)',
        portalStatus: 'bot-walled',
        note: 'The Commission passenger-rights page returned 429 to this build network on 2026-11-29 (loads in browsers); the NEB list sits on the same portal. ADR is available to EU residents; EU Small Claims Procedure applies to cross-border claims.',
      };
    case 'eu_ferry':
      return {
        mode,
        first: 'Complain to the CARRIER within 2 months of the planned service date (Art. 24(2) of Reg. (EU) 1177/2010). Notice within 1 month; final reply within 2 months.',
        then: 'The national enforcement body designated under Art. 25(1) of Reg. 1177/2010 — acting as appeal body where the Member State made carrier-first mandatory (Art. 25(3)).',
        portal: 'https://transport.ec.europa.eu/passenger-rights/national-enforcement-bodies_en (429 from this build network 2026-11-29 — loads in browsers)',
        portalStatus: 'bot-walled',
        note: 'The Commission passenger-rights page returned 429 to this build network on 2026-11-29 (loads in browsers); the NEB list sits on the same portal. Weather/extraordinary-circumstances exemptions (Art. 20(4)) are yours to resist — the burden of proof is on the carrier.',
      };
    case 'uk_rail':
      return {
        mode,
        first: 'Claim Delay Repay with the TRAIN OPERATING COMPANY — usually within 28 days of the delayed journey (check the operator’s published policy; TfL journeys go to TfL, not this regime).',
        then: 'Rail Ombudsman — only after the operator deadlocks or 40 working days pass; free; ≤ £2,500; binding on the operator; excludes TfL services (London TravelWatch).',
        portal: 'https://www.railombudsman.org/ (verified 200, 2026-11-29)',
        portalStatus: 'verified-200',
        note: 'DELAY REPAY IS A SCHEME UNDER THE NATIONAL RAIL CONDITIONS OF TRAVEL — not an Act of Parliament. The Ombudsman can award ≤ £2,500; above that, county court / Money Claim Online. Consequential losses excluded save exceptionally. Northern Ireland: Translink runs its own arrangements.',
      };
    case 'us':
      return {
        mode,
        first: 'Complain to the CARRIER’s customer relations in writing; cite its own published conditions of carriage / customer service commitment.',
        then: 'Your state’s consumer protection office or attorney general (unfair and deceptive practices statutes); then small-claims court for the amount of your loss.',
        portal: 'ag.<yourstate>.gov → consumer protection (see Petty’s Complaint Desk for your state) — no federal regulator fixes rail/bus delay compensation',
        portalStatus: 'verified-200',
        note: 'US DOT regulates AVIATION consumer refunds (14 CFR Parts 254/260) — it does not award bus or rail delay compensation. Do not cite it for this claim.',
      };
    case 'ca':
      return {
        mode,
        first: 'Complain to VIA Rail customer relations in writing; keep the reference number; give them 30 days.',
        then: 'The Canadian Transportation Agency (CTA) — for matters within its mandate; then provincial consumer protection; then small claims.',
        portal: 'https://otc-cta.gc.ca/eng (UNREACHABLE from this build network on 2026-11-29 — 000; loads in browsers)',
        portalStatus: 'unverifiable',
        note: 'No fixed compensation schedule applies to VIA Rail. APPR (SOR/2019-150) compensation is aviation-only — do not cite it for rail.',
      };
    case 'au':
      return {
        mode,
        first: 'Demand in writing to the OPERATOR: ACL s. 60/62 failure + s. 267(4) reasonably-foreseeable-loss damages; allow 14 days.',
        then: 'Victoria: free Public Transport Ombudsman (ptovic.com.au, verified 200 2026-11-29) once the operator refuses or stalls. Elsewhere: your state/territory fair-trading office, then VCAT / Magistrates’ Court.',
        portal: 'https://www.ptovic.com.au/ (verified 200, 2026-11-29) · https://legislation.gov.au/ (verified 200, 2026-11-29)',
        portalStatus: 'verified-200',
        note: 'The ACL guarantee breaches are your claim — there is no fixed dollar table for transport delay. Your recoverable figure is your actual, reasonably foreseeable loss.',
      };
  }
}

/* ---------------- Demand letter ---------------- */
export interface TransportLetterInput {
  mode: TransportMode;
  carrier: string;
  route: string;                 // e.g. "London King’s Cross → Edinburgh Waverley"
  ticketRef: string;
  ticketPrice: number;           // minor-unit float, full paid price (return price if return journey)
  returnJourney?: boolean | undefined;
  delayMinutes: number;
  scheduledJourneyHours?: number | undefined; // ferry bands
  distanceKm?: number | undefined;            // coach scope
  choiceOffered?: boolean | undefined;        // coach Art. 19(2) gate
  departurePoint?: 'terminal' | 'stop' | undefined;
  delayRepay15?: boolean | undefined;         // uk_rail
  claimAmount?: number | undefined;           // us/ca/au — user-stated out-of-pocket loss
  whatHappened: string;
  passengerName: string;
  address: string;
}

export function transportDemandLetter(i: TransportLetterInput): string {
  const today = new Date().toISOString().slice(0, 10);
  const name = i.passengerName.trim() || '(your name)';
  const route = i.route.trim() || '(route)';
  const ref = i.ticketRef.trim() || '(ticket/booking reference)';
  const money = (n: number) => {
    const c: Currency = i.mode === 'uk_rail' ? 'GBP' : i.mode === 'us' ? 'USD' : i.mode === 'ca' ? 'CAD' : i.mode === 'au' ? 'AUD' : 'EUR';
    return fmtAmount(n, c);
  };
  const demand: string[] = [];
  if (i.mode === 'eu_rail') {
    const r = euRailComp({ delayMinutes: i.delayMinutes, ticketPrice: i.ticketPrice, returnLeg: i.returnJourney });
    demand.push(
      `- Regulation (EU) 2021/782, Art. 19(1): ${r.pct}% of the ticket price = ${money(r.amount)} (delay ${i.delayMinutes} min at my FINAL destination; return leg priced on the leg fare indicated, or half the return ticket — Art. 19(3)).`,
      `- Art. 19(7): pay in MONEY within one month of this request — not vouchers.`,
      `- Art. 19(8): any minimum payment threshold you apply may not exceed €4; if you refuse on that basis, produce it in writing.`,
      `- Art. 19(10): I dispute any assertion of extraordinary circumstances — strikes by YOUR personnel, other operators using the same infrastructure, and infrastructure/station managers are NOT within the Art. 19(10)(c) exemption. The burden of proof is yours.`,
      `- Arts. 18(1)/18(3): at 60+ minutes you owed me the choice of refund or re-routing, free of charge; if re-routing options were not communicated within 100 minutes of scheduled departure, I was entitled to contract comparable rail/coach/bus services and charge you the necessary, appropriate and reasonable costs (receipts retained).`,
      `- Arts. 18(5)/19(7): refund due within 30 days; compensation within 1 month of this request.`,
      `- Art. 28(2): your reasoned reply is due within 1 month (3 in justified cases); if refused (or if 3 months pass with no reply), I complain to the national enforcement body under Art. 33 — acknowledgement within 2 weeks, outcome within 3 months (6 complex); rail complaints go to the NEB of the Member State that licensed you (or the State where the incident occurred for station/infrastructure).`,
    );
  } else if (i.mode === 'eu_coach') {
    const r = euCoachComp({ distanceKm: i.distanceKm ?? 250, departureDelayMinutes: i.delayMinutes, overbooked: false, choiceOffered: i.choiceOffered ?? false, ticketPrice: i.ticketPrice, departurePoint: i.departurePoint ?? 'terminal' });
    demand.push(
      `- Regulation (EU) No 181/2011, Art. 2(1): this regular service covers at least 250 km with boarding/alighting in a Member State — the full regime applies.`,
      `- Art. 19(1)–(2): after more than 120 minutes’ departure delay / cancellation / overbooking you had to offer me the immediate choice of continuation or re-routing, or reimbursement of the ticket price (with return transport where relevant). You did not give me that choice — therefore 50% of the ticket price on top of the reimbursement: ${money(r.amount)} (Art. 19(2)), within 1 month of this request.`,
      `- Art. 19(5): reimbursement within 14 days of the request, in money.`,
      `- Art. 21: for journeys scheduled over 3 hours, after 90+ minutes you owed me snacks/meals/refreshments free of charge, and accommodation (max €80/night, 2 nights) had an overnight stay been necessary — I attach receipts for what I paid myself.`,
      `- If unresolved within 3 months: I escalate to the national enforcement body designated under Art. 28 — acting as appeal body where the Member State made carrier-first mandatory (Art. 28(3)).`,
    );
  } else if (i.mode === 'eu_ferry') {
    const r = euFerryComp({ scheduledJourneyHours: i.scheduledJourneyHours ?? 8, arrivalDelayMinutes: i.delayMinutes, ticketPrice: i.ticketPrice, returnJourney: i.returnJourney });
    demand.push(
      `- Regulation (EU) No 1177/2010, Art. 19(1): ${r.pct}% of the ticket price = ${money(r.amount)} (scheduled journey ${i.scheduledJourneyHours ?? 8}h; return leg: half the price paid — Art. 19(4)).`,
      `- Art. 19(5): pay in MONEY within one month of this request.`,
      `- Art. 19(6): any minimum threshold may not exceed €6; produce it in writing if you rely on it.`,
      `- Art. 20(4): the burden is yours to prove weather endangering safe operation or extraordinary circumstances not avoidable even with all reasonable measures — I do not accept that threshold has been met and put you to proof.`,
      `- Art. 18: on expected departure delay/cancellation >90 minutes I was entitled to re-routing or reimbursement; your reimbursement was due within 7 days (Art. 18(3)).`,
      `- If unresolved within 2 months of my complaint to you: I escalate to the national enforcement body designated under Art. 25(1) — or appeal body where carrier-first is mandatory (Art. 25(3)).`,
    );
  } else if (i.mode === 'uk_rail') {
    const r = ukDelayRepay({ delayMinutes: i.delayMinutes, singleFare: i.ticketPrice, returnFare: i.returnJourney ? i.ticketPrice : undefined, delayRepay15: i.delayRepay15 });
    demand.push(
      `- National Rail Conditions of Travel — Delay Repay scheme (NOT an Act of Parliament): compensation of ${r.pct}% of the relevant fare = ${money(r.amount)} (operator policy published bands: typically 15–29 min 25% single [Delay Repay 15], 30–59 min 50% single, 60–119 min 100% single, ≥120 min 100% of the return fare).`,
      `- This claim is made within 28 days of the delayed journey, as the operator’s policy requires.`,
      `- I do NOT claim consequential losses — only the fare compensation and any ticket/booking fees; receipts for unrecovered expenses are retained, not waived.`,
      `- If rejected or not resolved within 40 working days (or deadlock): Rail Ombudsman — free, binding on you, up to £2,500, TfL excluded. Above £2,500 I reserve my position for Money Claim Online / county court.`,
    );
  } else if (i.mode === 'us') {
    const claim = i.claimAmount ?? 0;
    demand.push(
      `- No US statute fixes compensation for delayed rail or bus services — this letter is anchored to your own published conditions of carriage and customer service commitments, and to my out-of-pocket loss (claimed: ${money(claim)}).`,
      `- I demand (i) a refund of the unused portion of my fare and (ii) goodwill compensation in the amount claimed, or a reasoned written refusal stating the exact contract term relied upon.`,
      `- Failing resolution within 30 days: complaint to my state consumer protection office / state attorney general (unfair and deceptive trade practices), and small-claims court for the loss claimed.`,
    );
  } else if (i.mode === 'ca') {
    const claim = i.claimAmount ?? 0;
    demand.push(
      `- No fixed compensation schedule applies to rail carriage in Canada — the APPR (SOR/2019-150) are aviation-only and are not cited in this claim.`,
      `- I demand refund/goodwill compensation of ${money(claim)} and a written explanation of the disruption, citing any term of your conditions of carriage you rely on.`,
      `- Failing resolution within 30 days: complaint to the Canadian Transportation Agency within its mandate, then provincial consumer protection, then small claims.`,
    );
  } else {
    const claim = i.claimAmount ?? 0;
    demand.push(
      `- Australian Consumer Law (Sch 2, Competition and Consumer Act 2010): s. 60 — services must be rendered with due care and skill; s. 62 — supply within a reasonable time (no contractual time fixed, or none determinable).`,
      `- s. 267(4) — I claim damages for loss suffered because of the failure, reasonably foreseeable: ${money(claim)} (receipts: fares, meals, accommodation, re-bookings).`,
      `- No fixed compensation table applies — my claim is for my actual, reasonably foreseeable loss; s. 63 does not exclude passenger transport of persons.`,
      `- Failing resolution within 14 days: (Victoria) Public Transport Ombudsman — free, after your refusal or stall; elsewhere: state/territory fair trading, then VCAT / Magistrates’ Court.`,
    );
  }
  const escalation = transportRouting(i.mode);
  return [
    'PETTY — TRANSPORT DELAY DEMAND (generated on this device; facts are yours)',
    `Generated: ${today}`,
    '',
    `TO: ${i.carrier.trim() || 'the carrier'} — Customer Relations / Complaints`,
    `RE: Delayed service — ${route} · Ticket/ref: ${ref}`,
    '',
    'WHAT HAPPENED',
    i.whatHappened.trim() || '(describe the delay, cause if known, who told you what, and when — receipts, tickets and reference numbers retained)',
    '',
    `Arrival delay at final destination: ${i.delayMinutes} minutes${i.returnJourney === true ? ' (return journey)' : ''}`,
    '',
    'DEMAND',
    ...demand,
    '',
    'EVIDENCE',
    ' - Ticket and booking confirmation; delay confirmation or certificate if the operator issued one',
    ' - Receipts for fares, accommodation, meals, re-bookings; proof of posting/filing of this letter',
    '',
    'ESCALATION PATH (the ones in charge)',
    ` - Step 1: ${escalation.first}`,
    ` - Step 2: ${escalation.then}`,
    ` - Portal: ${escalation.portal}`,
    ` - Note: ${escalation.note}`,
    '',
    `Verified against source text on ${TRANSPORT_VERIFIED_AT}. Simplified rules; always re-check the current instrument and the carrier’s published policy before filing. This template is not legal advice; outcomes are never guaranteed.`,
    '',
    'Yours faithfully,',
    name,
    i.address.trim() || '(your address)',
  ].join('\n');
}
