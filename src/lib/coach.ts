/* Petty — Tier 0 "Explain my result" coach. FREE INFERENCE BY CONSTRUCTION:
 * no model, no network, no tokens — a deterministic, cited composer that reads the
 * same statute record the engine uses (1177/2010 · 181/2011 · 2021/782 · NRCoT scheme).
 * Firecrawl pattern: the words are precomputed ONCE at build/write time and frozen
 * into the bundle with provenance (TRANSPORT_VERIFIED_AT). At runtime the browser
 * reads this cache — nothing phones anywhere, usage is $0 forever.
 * Optional Tier 2 (on-device model) may later SOFTEN tone; it never replaces:
 *   citation without verification = wrong, always. See internal/reports/2026-11-30_free-inference-architecture.md */
import { fmtAmount, TRANSPORT_VERIFIED_AT } from '../transport';
import type { Currency } from '../transport';

export type CoachMode = 'eu_rail' | 'eu_coach' | 'eu_ferry' | 'uk_rail' | 'us' | 'ca' | 'au';

export interface CoachFacts {
  mode: CoachMode;
  delayMinutes: number;
  /** Engine-computed outcome: percentage band engaged (0 means none). Null for gap regimes. */
  pct: 0 | 25 | 50 | 100 | null;
  /** Engine-computed payable amount, in the regime's currency. Null for gap regimes. */
  amount: number | null;
  /** For coach regimes: did the carrier offer continuation/re-routing/refund at the time? */
  choiceOffered?: boolean | undefined;
  /** Coach regimes only. */
  distanceKm?: number | undefined;
  /** Ferry regimes: scheduled journey length in hours (sets the threshold band). */
  scheduledJourneyHours?: number | undefined;
  /** UK only: Delay Repay 15 (15-min threshold, 25% single fare). */
  delayRepay15?: boolean | undefined;
}

export interface CoachBrief {
  /** One human line — what happened to YOUR claim. */
  headline: string;
  /** Why — grounded in the exact instrument + article; the "citation or silence" layer. */
  why: string;
  /** Ordered actions, fewest first. The UI renders them as a checklist. */
  steps: string[];
  /** The traps — where people quietly give money away. */
  watch: string[];
}

const money = (n: number | null, c: Currency): string => (n === null ? '—' : fmtAmount(n, c));

export function coachBrief(f: CoachFacts): CoachBrief {
  switch (f.mode) {
    case 'eu_rail': {
      const engaged = f.pct !== null && f.pct > 0;
      const band = f.delayMinutes >= 120 ? '120+ minutes' : f.delayMinutes >= 60 ? '60–119 minutes' : 'under 60 minutes';
      return {
        headline: engaged
          ? `The railway owes you ${money(f.amount, 'EUR')} — that is ${String(f.pct)}% of your fare, and it is not a favour.`
          : 'No cash from this leg — the 60-minute threshold was not reached.',
        why: engaged
          ? `Your arrival at the FINAL destination was ${band} late on the ticket through-fare. Reg. (EU) 2021/782, Art. 19(1) sets 25% for 60–119 min and 50% at 120+ min. Paid within one month in MONEY at your request (Art. 19(7)); a carrier’s minimum non-payment threshold may not exceed €4 (Art. 19(8)). The carrier bears the burden of proving an Art. 19(10) extraordinary circumstance — its own staff strikes do NOT qualify, and neither do acts of the infrastructure operator.`
          : `Reg. (EU) 2021/782, Art. 19(1) only engages at 60+ minutes on the through-ticket’s final destination (yours: ${band}). If the train was cancelled or re-routing was pushed past 60 minutes, Art. 18 gives you a CHOICE — refund, earliest re-routing, or re-routing on a later date — with a 100-minute rule (Art. 18(3)) letting you book comparable services elsewhere and be reimbursed if they don’t communicate options in time.`,
        steps: [
          'Claim to the railway undertaking in writing (quote Art. 19(1)) within 3 months of the incident — Art. 28(1).',
          'Ask for MONEY, not vouchers (Art. 19(7)) — say the word “bank transfer” or “refund in money”.',
          'Give them 1 month; 3 only in genuinely justified cases (Art. 28(2)).',
          'If rejected or ignored → the National Enforcement Body of the licensing Member State — complain within 3 months of their answer (or of silence); the NEB acknowledges within 2 weeks and handles in ≤3 months (Art. 33(4)).',
        ],
        watch: [
          'They will offer vouchers and a shrug — Art. 19(7) says money at your request.',
          '“Extraordinary circumstance” is theirs to PROVE, with the care required — you don’t have to disprove it.',
          'Through-tickets: the clock stops at the FINAL destination, not at the interchange (Art. 19(1)).',
        ],
      };
    }
    case 'eu_coach': {
      const longHaul = (f.distanceKm ?? 0) >= 250;
      const bigDelay = f.delayMinutes >= 120;
      const meals = f.delayMinutes > 90;
      return {
        headline: bigDelay
          ? 'They owe you money: your choice at the moment of disruption, plus cash when their system fails.'
          : meals
            ? 'Not cash yet — but food, drinks and a bed are owed to you right now.'
            : 'Under the 120-minute line — no cash from this trip.',
        why: `Reg. (EU) 181/2011 (regular services ≥250 km, boarding/alighting in a Member State). Art. 2(1) scope: ${longHaul ? 'your scheduled route is long-haul — in scope' : 'short hop — OUT of Regulation scope, sorry'}. Departure delayed >120 min, cancellation, or overbooking: Art. 19(1)–(2) obliges the carrier to IMMEDIATELY offer (a) re-routing at the earliest or (b) refund — and if they fail to offer the choice, you are owed 50% of the ticket price ON TOP of the reimbursement, within 1 month. Art. 5 grants meals and care at >90-minute departure delays on >3h journeys (accommodation ≤ €80/night, max 2 nights). Art. 19(5): refund in 14 days, in money.`,
        steps: [
          'Demand the choice in writing NOW — continuation, re-routing, or refund — their failure to offer it is exactly what triggers the +50% (Art. 19(2)).',
          'Keep the ticket and every delay notice (photo the departure board).',
          'Written complaint to the carrier within 3 months; expect a notice within 1 month and a final reply ≤3 months (Arts. 26–27).',
          'No useful reply → the NEB of the Member State where you boarded (or appeal body where the MS mandates carrier-first — Art. 28(3)).',
        ],
        watch: [
          'Bus-stop delays >120 min: Art. 19(4) grants re-route/refund — the extra 50% is contested ground; demand it politely, concede it loudly — never quietly.',
          '“Extraordinary circumstances” here must be something even the most careful carrier couldn’t avoid — breakdowns they ignored are not that.',
          'Accepting the refund kills the 50% top-up claim — Art. 19(1) choice first, paperwork second.',
        ],
      };
    }
    case 'eu_ferry': {
      const h = f.scheduledJourneyHours ?? 0;
      const threshold = h <= 4 ? 1 : h <= 8 ? 2 : h <= 24 ? 3 : 6;
      const band = `your scheduled journey sets the threshold — ${String(threshold)} h at the final port (doubled ⇒ 50%)`;
      return {
        headline: (f.pct ?? 0) > 0
          ? `The operator owes you ${money(f.amount, 'EUR')} — half the fare if the delay doubled your threshold.`
          : 'Below the delay threshold for your journey length — no cash.',
        why: `Reg. (EU) No 1177/2010, Art. 19(1): 25% of the ticket price for a final-port delay of ≥1 h (journey ≤4 h), 2 h (>4–8 h), 3 h (>8–24 h) or 6 h (>24 h); DOUBLE that threshold ⇒ 50% — ${band}. Money at your request, within one month (Art. 19(5)); return leg on half the price (Art. 19(4)); the carrier’s minimum non-payment floor may not exceed €6 (Art. 19(6)). Art. 20(4) lets them off ONLY for weather endangering safe operation or extraordinary circumstances unavoidable even with reasonable measures — the burden is on them. Art. 18: expected >90 min delay/cancellation ⇒ re-routing or reimbursement (within 7 days, Art. 18(3)).`,
        steps: [
          'Complaint to the operator within 2 months of the incident (Art. 24) — quote Art. 19(1) and demand money.',
          'Wait 2 months for their answer.',
          'No answer or a refusal → the NEB designated under Art. 25 — complain within 2 months of the outcome (Art. 25(1)).',
        ],
        watch: [
          'Weather vs. “we didn’t get the crew there”: only safety-threatening weather discharges them (Art. 20(4)).',
          'Vouchers are not money — say “Art. 19(5): at my request, in money.”',
        ],
      };
    }
    case 'uk_rail': {
      return {
        headline: 'This is a scheme, not a statute — but the money is still real.',
        why: `Delay Repay is an operator scheme under the National Rail Conditions of Travel — NOT legislation. Typical bands: 15–29 min ⇒ 25% of a single fare (Delay Repay 15 operators only — you ticked ${f.delayRepay15 === true ? 'yes, 25% band applied' : 'no — 30-min band'} ); 30–59 min ⇒ 50%; 60–119 min ⇒ 100% of a single fare (some pay 50% of a return); 120+ min ⇒ 100% of the return fare. Published policies vary by operator — check yours. Claims usually within 28 days.`,
        steps: [
          'Claim via the operator’s Delay Repay form with ticket photo + journey details.',
          'If refused or stalled for 40 working days → Rail Ombudsman (free, binding on the operator up to £2,500 — TfL journeys excluded: London TravelWatch instead).',
        ],
        watch: [
          'Consequential loss (hotel, missed meeting): excluded — ask exceptionally, never as the headline.',
          'Operators use “scheme discretion” to fudge the band edges — quote their OWN published policy back at them.',
        ],
      };
    }
    case 'us':
    case 'ca':
    case 'au': {
      return {
        headline: 'No fixed table here — you claim actual loss instead, and that’s still actionable.',
        why: f.mode === 'au'
          ? 'Australia: the Australian Consumer Law (ACL, Schedule 2 to the Competition and Consumer Act 2010) guarantees services with due care and skill (s. 60), fit for disclosed purpose (s. 61), within a reasonable time (s. 62); s. 267(4) allows damages for reasonably foreseeable loss. No fixed compensation schedule — but if the service failed, your REASONABLE direct loss (ticket, rebooking, quantifiable consequential cost) is claimable.'
          : f.mode === 'ca'
            ? 'Canada: VIA / intercity rail and bus have no statutory compensation schedule (APPR SOR/2019-150 are aviation-only). Recourse = the carrier’s customer-relations process → Canadian Transportation Agency where it accepts the complaint → provincial consumer protection → small claims (waived fees make this viable alone).'
            : 'United States: no federal statute fixes rail/bus delay compensation (14 CFR 260/254 regimes are aviation-only). Recourse = the carrier’s published customer commitment (contract — enforce it; UDAP state statutes — investigate actual losses; small claims for the rest).',
        steps: [
          'Write the carrier: itemise actual loss (ticket + consequential direct costs), cite the ACL s. 60/61/62 (AU) / contract breach (US/CA), set a 14-day deadline.',
          'No useful reply → AU: PTO (state) after refusal/stall (ptovic.com.au for Victoria) · CA: CTA complaint → provincial consumer office · US: state AG UDAP division → small claims.',
        ],
        watch: [
          'Goodwill gestures expire quietly — a claim in writing preserves your position; a phone call preserves nothing.',
          'Consequential loss must be REASONABLE and DIRECT — hotel because the connection mattered, not because you were sad.',
        ],
      };
    }
  }
}

/* ---- Local, bounded memo of what we already told this user (never transmitted, FIFO-trimmed) ---- */
const CACHE_KEY = 'petty.coach.memo';
const MAX_MEMO = 30;
/* Node/test environments have no localStorage — one process-wide fallback so the memo round-trips. */
const memoryFallback = new Map<string, CoachBrief>();
const isBrief = (b: unknown): b is CoachBrief => {
  if (typeof b !== 'object' || b === null) return false;
  return typeof Reflect.get(b, 'headline') === 'string' && typeof Reflect.get(b, 'why') === 'string' && Array.isArray(Reflect.get(b, 'steps')) && Array.isArray(Reflect.get(b, 'watch'));
};
const memoStore = (): Map<string, CoachBrief> => {
  if (typeof globalThis.localStorage === 'undefined') return memoryFallback;
  try {
    const raw = globalThis.localStorage.getItem(CACHE_KEY);
    if (raw !== null) {
      const v: unknown = JSON.parse(raw);
      if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
        const out = new Map<string, CoachBrief>();
        for (const [k, val] of Object.entries(v)) if (isBrief(val)) out.set(k, val);
        return out;
      }
    }
  } catch { /* fall through to fallback */ }
  return new Map();
};
export function cachedBrief(key: string): CoachBrief | null {
  const m = memoStore();
  return m.get(key) ?? null;
}
export const memoKey = (parts: (string | number | null | undefined)[]): string => {
  const s = parts.join('|');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return `c${h.toString(36)}`;
};
export function memoBrief(key: string, brief: CoachBrief): void {
  const m = memoStore();
  m.set(key, brief);
  while (m.size > MAX_MEMO) { const oldest = m.keys().next().value; if (oldest === undefined) break; m.delete(oldest); }
  try {
    if (typeof globalThis.localStorage !== 'undefined') globalThis.localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(m)));
  } catch { /* memo is a nicety, never a requirement */ }
}
export const COACH_VERIFIED_AT = TRANSPORT_VERIFIED_AT;
