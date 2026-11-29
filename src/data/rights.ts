/* Petty — the Rights registry. One contract for every consumer right, everywhere.
 *
 * Chain of every entry: LAW → REGULATOR (with level of government) → CHANNEL → EVIDENCE
 * → DEADLINE → REMEDY → ESCALATION. Citation or silence: an entry ships only with a
 * verified legal basis, or explicitly labelled unverifiable. No invented portals, no
 * invented notice periods, no paraphrased statutes presented as law.
 *
 * Jurisdiction path: market code (ISO-ish: US, GB, AU, CA, EU, NG, …) + level:
 *   'supranational' (ECOWAS, EU, AU) · 'federal' · 'state' · 'provincial' · 'local'
 * Government-level fidelity: what's enforced federally is enforced federally; where a right
 * lives at state level (tenancy in NG, consumer tribunals in some provinces/states), the entry
 * says so — we do not blend levels.
 *
 * Verification protocol (same as the transport engines, 2026-11-26 onwards): primary source
 * preferred — internet gazette / official journal / regulator's own site. Bot-walled
 * (403/429) pages are labelled and linked, never reproduced. Unreachable pages are named
 * with the date they were unreachable. Secondary-only corroboration is labelled as such.
 * Statuses:
 *   documented  — law + regulator + channel verified against primary (or corroborated
 *                 primary-ish) sources on verifiedAt; safe to print.
 *   portal-only — the regulator/portal is verified to exist and load; the underlying
 *                 statute/channel detail is not yet confirmed to Petty's bar.
 *   partial     — some steps verified; gaps are marked inline.
 *   unverified  — nothing printable yet; exists so the gap is visible, never as law.
 * An unverified entry is a to-do, not a right. It is never shown as usable until verified.
 */

export const RIGHTS_VERIFIED_AT = '2026-11-29';

export type GovernmentLevel = 'supranational' | 'federal' | 'state' | 'provincial' | 'local';
export type RightsDomain =
  | 'energy_utilities'
  | 'banking_financial'
  | 'telecommunications'
  | 'transport'
  | 'food_product_safety'
  | 'employment_wages'
  | 'housing_tenancy'
  | 'consumer_contracts'
  | 'public_services'
  | 'data_privacy'
  | 'environment_noise'
  | 'tax_debt';

export type RightStatus = 'documented' | 'portal-only' | 'partial' | 'unverified';
export type RegUrlStatus = 'verified-200' | 'bot-walled' | 'unverifiable' | 'unverified';

export interface EscalationStep { name: string; how: string; url?: string | undefined }

export interface RightsEntry {
  id: string;                    // stable slug, e.g. 'ng.energy.disco-unmetered-billing'
  market: string;                // 'NG' | 'US' | 'GB' | 'AU' | 'CA' | 'EU' …
  level: GovernmentLevel;
  domain: RightsDomain;
  jurisdiction: string;          // 'Nigeria (federal)' | 'Oyo State' | 'Ibadan LGAs' …
  title: string;                 // short, plain-English
  right: string;                 // one sentence: "You have the right to …"
  legalBasis: string[];          // empty only when status !== 'documented' — then the gap is explicit
  regulator: string;             // agency at the correct level of government
  regulatorUrl?: string | undefined;
  regulatorUrlStatus: RegUrlStatus;
  channel: string[];             // first-step obligation (who/how/ticket/window)
  evidence: string[];
  deadline?: string | undefined; // notice & complaint windows, verbatim from the instrument or its official guidance
  remedies: string[];
  escalation: EscalationStep[];
  status: RightStatus;
  verifiedAt: string | null;     // null ⇐ unverified
  note?: string | undefined;
}
