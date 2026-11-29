/* The Daily Brief — deterministic, on-device, date-rotated.
 * Social-justice framing, action-first lines. These are ACTION PROMPTS, not legal advice and
 * not headlines — nobody is breaking news here. Every line is a thing a person can do TODAY
 * with this app or on paper. Rotation is by calendar day, reproducible, needs no network. */
export type BriefTarget = 'guard' | 'recover' | 'radar' | 'vault';
export interface DailyBrief {
  day: string;         /* thematic lane, shown as the kicker */
  line: string;        /* the thing itself */
  action: string;      /* button label */
  target: BriefTarget; /* where the button takes them */
}

export const DAILY_BRIEFS: DailyBrief[] = [
  { day: 'TENANTS', line: 'Your landlord kept the deposit? Clock it — most return windows run 14–30 days. A cited letter beats a shouting match.', action: 'Start the deposit packet', target: 'recover' },
  { day: 'WAGES', line: 'Short-paid again? Pull your payslips and total the gap. A number on paper is the beginning of every wage case.', action: 'Open the guard file', target: 'guard' },
  { day: 'EVIDENCE', line: 'Today: photograph one thing that matters — a receipt, a meter reading, a payslip, a dated notice. Evidence decays by morning.', action: 'Keep it in the vault', target: 'vault' },
  { day: 'DEBT & CREDIT', line: 'Got a collection letter? Do not pay in panic. Check the amount, the age and the collector’s license first — on paper, in writing.', action: 'Check the paperwork', target: 'guard' },
  { day: 'POWER & UTILITIES', line: 'Disconnection threatened? The supplier must follow procedure. File the dispute — do it before the shut-off date, in writing.', action: 'See your options', target: 'recover' },
  { day: 'TRAVEL', line: 'Flight delayed 3+ hours? The compensation band is fixed by distance — ask for it in writing, cite the rule, set a 28-day clock.', action: 'Compute your band', target: 'recover' },
  { day: 'CONSUMER', line: 'Bought something that kills people? Open your food/drug/device watch — a five-minute report feeds the recall desk.', action: 'Check open alerts', target: 'radar' },
  { day: 'POLICE & STOPS', line: 'Know the stop rules for your country before you need them. Print the card. Hand it over after the fact, not mid-stop.', action: 'Read the rights rail', target: 'radar' },
  { day: 'INSTITUTIONS', line: 'A complaint to a regulator, done right: name the statute, attach the evidence, demand a response window in writing.', action: 'Draft it now', target: 'recover' },
  { day: 'COMMUNITY', line: 'One hour for the block: walk one neighbor through one letter — a deposit demand, a wage grievance, a council email. Multiplied is legal aid.', action: 'Open the toolkit', target: 'recover' },
  { day: 'RECORDS', line: 'Open your tracker. Three such filed? Chase all three today — regulators answer persistence before politeness.', action: 'Check your tracker', target: 'recover' },
  { day: 'KNOW THE RULE', line: 'Read one statute entry new to you in the Black Book. One per day is 365 a year — enough to argue rings around most officials.', action: 'Open the registry', target: 'vault' },
  { day: 'PRACTICE', line: 'The win was never the hearing. It is the ledger kept, the deadlines watched, the letters sent — the discipline is the advocacy.', action: 'Watch your clocks', target: 'guard' },
  { day: 'VOICE', line: 'If a company threatens you for a complaint — fine, regulators: that is exactly what they are for. Retaliation is a reportable offense in most places.', action: 'Learn the retaliation rule', target: 'vault' },
  { day: 'PRESS & POWER', line: 'Freedom of information beats outrage: file one FOI for one public record you were told you could not see.', action: 'Start with the rules', target: 'vault' },
  { day: 'SOLIDARITY', line: 'Share Petty with one organizer, clinic or union rep. The law doesn’t do viral — distribution is the multiplier.', action: 'See how teams work', target: 'vault' },
];

/** Index by calendar day (local time), stable and reproducible. */
export const briefForDate = (d: Date): DailyBrief => {
  const days = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
  const idx = ((days % DAILY_BRIEFS.length) + DAILY_BRIEFS.length) % DAILY_BRIEFS.length;
  const brief = DAILY_BRIEFS[idx];
  if (brief === undefined) throw new Error('daily brief rotation out of bounds');
  return brief;
};
