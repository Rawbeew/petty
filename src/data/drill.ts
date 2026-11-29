/* THE DRILL — make our users smart.
 * One deterministic question a day, drawn from the shipped doctrine (ticker, packets, rights registry).
 * Every answer carries the "why" in plain English and the lane it came from. Not legal advice —
 * a sparring partner for your own literacy. Rotation is calendar-stable, offline, reproducible.
 * Difficulty: reader → practitioner → advocate. */
export type DrillLane = 'deposit' | 'travel' | 'debt' | 'wages' | 'process' | 'consumer';
export interface DrillQuestion {
  id: string; lane: DrillLane; level: 1 | 2 | 3;
  q: string; choices: [string, string, string]; answer: 0 | 1 | 2;
  why: string;
}
export const DRILL: DrillQuestion[] = [
  { id: 'dep-ca-21', lane: 'deposit', level: 1, q: 'In California, how many days does your landlord get to return the deposit after you move out?', choices: ['30 days', '21 days', '45 days'], answer: 1, why: 'CA Civ. Code § 1950.5(g): 21 days. The demand letter cites it and sets the 14-day response clock — cite, evidence, consequence.' },
  { id: 'dep-proc', lane: 'deposit', level: 2, q: 'Your demand letter to the landlord should do which three things?', choices: ['Be polite, firm, and dated', 'Cite the statute, attach the evidence, demand a response window', 'Threaten court and shame them publicly'], answer: 1, why: 'The playbook: statute + exhibit + deadline. Politeness is free; citation is leverage. Escalate to the desk if the window lapses.' },
  { id: 'eu261-600', lane: 'travel', level: 1, q: 'Under EU261/UK261, for a flight delay of 3+ hours, what decides the €250 / €400 / €600 band?', choices: ['Your ticket price', 'How angry the passenger was', 'Distance of the flight'], answer: 2, why: 'Fixed by distance: ≤1500km €250 · 1500–3500km €400 · >3500km €600. UK261 mirrors in £ (£220/£350/£520). Airlines stall — your letter should not.' },
  { id: 'mtl31-4', lane: 'travel', level: 2, q: 'Montreal 1999, Article 31(4): miss the damage/delay notice window and…', choices: ['You can still sue, just with more paperwork', 'No action lies — miss it and the claim is dead', 'The airline pays double'], answer: 1, why: '7 days from delivery for damage · 21 days for delay. After that the cause of action itself perishes. The statute clock is why the Clockwatch exists.' },
  { id: 'cta-700', lane: 'travel', level: 3, q: 'Canada — CTA large carriers (Air Passenger Protection): a controllable delay of 6–9 hours owes…', choices: ['C$400', 'C$700', 'C$1,000'], answer: 1, why: 'CTA s. 19: C$400 (3–6h) · C$700 (6–9h) · C$1,000 (9h+), for large carriers, when it is within the carrier’s control.' },
  { id: 'fca-8w', lane: 'debt', level: 2, q: 'UK FCA rules for financial complaints (banks, insurers, lenders) require the firm to give a final response within…', choices: ['8 weeks', '14 days', '6 months'], answer: 0, why: 'FCA DISP: 8 weeks. No final response, or nothing you accept → Financial Ombudsman Service — free, and it binds the firm.' },
  { id: 'fos-6m', lane: 'debt', level: 3, q: 'You get a rejection letter (or silence) from a UK firm. The Financial Ombudsman route closes when?', choices: ['12 months from the event', '6 months from the firm’s final response', 'Whenever you feel like it'], answer: 1, why: 'FOS: refer within 6 months of the final response. The regulator answers those who file on time — set the clock before you finish writing the letter.' },
  { id: 'debt-arrest', lane: 'debt', level: 1, q: 'A collector tells you you can be jailed if you don’t pay a consumer debt tonight. Truth?', choices: ['Pay immediately — that’s how the system works', 'False — consumer debt is civil, not criminal', 'Only if the amount is over a threshold'], answer: 1, why: 'No prison for unpaid civil debt in the covered jurisdictions — anyone claiming otherwise is confessing to a prohibited practice. Write down the call, name the firm, report it.' },
  { id: 'wage-gap', lane: 'wages', level: 1, q: 'Your payslip is short again. First move?', choices: ['Quit and lodge a tribunal claim today', 'Total the gap on paper, demand an itemized correction in writing with a deadline', 'Skip lunch until payroll notices'], answer: 1, why: 'A number on paper is the beginning of every wage case. Citation + arithmetic + window, then the desk. Quitting burns your evidence of ongoing loss.' },
  { id: 'letter-beats', lane: 'process', level: 2, q: 'Why does a cited demand letter beat a shouting match at the counter?', choices: ['It frightens clerks', 'It creates a dated record the law recognizes — statute, evidence, consequence, deadline', 'It looks professional to HR'], answer: 1, why: 'The law runs on paper: notice, exhibit, deadline. The letter is not etiquette — it is the remedy being triggered.' },
  { id: 'evidence-decay', lane: 'process', level: 1, q: 'Evidence you will need in 30 days if your dispute escalates is best collected…', choices: ['When the hearing approaches', 'Now, before it decays — photo the receipt/meter/payslip/notice with today’s date', 'It will still exist wherever it is'], answer: 1, why: 'Evidence decays by morning: prices change, slips fade, displays reset. Capture with a date stamp. The vault is local, permanent, and yours.' },
  { id: 'regs-persist', lane: 'process', level: 3, q: 'A regulator’s first answer is “not our remit”. The playbook says…', choices: ['Accept it and try elsewhere', 'Resubmit restating the remit line, stating exactly which delegated duty covers it — persistence before politeness', 'Phone every week until annoyed'], answer: 1, why: 'Remit letters fail on vagueness, not on merit. Name the specific delegated responsibility and the consumer-harm hook; attach the packet; keep the reference number.' },
];


/** Difficulty ramp from the user's RECENT answers on this device (not a global signal).
 *  No data → level 1. ≥80% recent → level 3, ≥50% → level 2, else level 1. */
export const preferredLevel = (recent: readonly number[]): 1 | 2 | 3 => {
  if (recent.length < 4) return 1;
  const acc = recent.reduce((a, v) => a + v, 0) / recent.length;
  if (acc >= 0.8) return 3;
  if (acc >= 0.5) return 2;
  return 1;
};
export const daySeed = (d: Date): number =>
  Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
