/* Petty — deterministic complaint bodies for the worldwide Rights desk.
 * Citation or silence: market/sector hooks appear ONLY where Petty has verified the
 * instrument. Everyone else gets a precise, hook-free letter — no invented statutes.
 * Audience: business (first letter) or regulator (second letter). Facts are the user's. */
import type { Issue } from '../data/issues';
import { NG_DOMAIN_HOOKS } from './rightsRoute';

export interface RightFacts {
  market: string;
  division?: string | undefined;
  business: string;
  date: string;
  what: string;
  amount?: string | undefined;
  outcome?: string | undefined;
  name?: string | undefined;
}

/** Verified-in-repo hooks per (market, domain). Empty = silence by design. */
const MARKET_HOOKS: Record<string, Record<string, string[]>> = {
  GB: {
    consumer_contracts: ['Consumer Rights Act 2015 (goods/services supplied will be of satisfactory quality)'],
    banking_financial: ['FCA complaints rules — firm must give written outcome within 8 weeks; Payment services/e-money: 15 business days (final within 35)'],
    energy_utilities: ['Supply licence conditions + Energy Ombudsman deadlock route'],
    data_privacy: ['UK GDPR / Data Protection Act 2018'],
    telecommunications: ['Ofcom General Conditions (supplier complaints process)'],
  },
  US: {
    banking_financial: ['Fair Credit Billing Act, 15 U.S.C. §1666 (billing errors); EFTA, 15 U.S.C. §1693 (electronic transfers); Regulation E'],
    telecommunications: ['47 C.F.R. §1.711 et seq. — FCC informal complaints'],
    consumer_contracts: ['Magnuson-Moss Warranty Act, 15 U.S.C. §2301 et seq.'],
    employment_wages: ['Fair Labor Standards Act, 29 U.S.C. §201 et seq.'],
  },
  AU: {
    consumer_contracts: ['Australian Consumer Law (Schedule 2, Competition and Consumer Act 2010 (Cth)) — automatic guarantees'],
    data_privacy: ['Privacy Act 1988 (Cth)'],
  },
  CA: {
    banking_financial: ['OBSI Terms of Reference — firm first (typically 90 days)'],
    data_privacy: ['PIPEDA (federal); Law 25 (Québec)'],
  },
  EU: {
    consumer_contracts: ['Directive 2011/83/EU (consumer rights); Directive 2005/29/EC (unfair commercial practices, as amended by Directive (EU) 2024/825)'],
    data_privacy: ['GDPR (EU) 2016/679'],
  },
};

/** EU member-state codes — EU hooks apply to all of them + EFTA/EEA for GDPR-class hooks. */
const EU_CODES = new Set(['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO']);

const ISSUE_HOOKS: Record<string, Record<string, string[]>> = {
  US: {
    'debt-collector': ['FDCPA, 15 U.S.C. §1692 et seq. · Regulation F, 12 C.F.R. §1006 — written debt-validation demand within 30 days of first contact stops collection until verified'],
    'flight-disrupted': ['US: 14 CFR Part 259/260 — DOT Aviation Consumer Protection informal complaint (no fixed delay compensation exists in US law)'],
  },
  GB: {
    'flight-disrupted': ['UK261 — Air Passenger Rights (SI 2019/278): fixed-sum compensation; complaint to the airline first, then your enforcement body'],
  },
  EU: {
    'flight-disrupted': ['Reg. (EC) 261/2004 — fixed-sum compensation for denied boarding/long delays/cancellations; UK261 (SI 2019/278) for UK departures'],
  },
};

function hooksFor(market: string, domain: string, issueId: string): string[] {
  const eu = EU_CODES.has(market) ? ISSUE_HOOKS['EU']?.[issueId] : undefined;
  const issueHit = ISSUE_HOOKS[market]?.[issueId] ?? eu;
  if (issueHit) return issueHit;
  if (market === 'NG') return NG_DOMAIN_HOOKS[domain] ?? [];
  const mh = MARKET_HOOKS[market]?.[domain];
  if (mh) return mh;
  if (EU_CODES.has(market)) return MARKET_HOOKS['EU']?.[domain] ?? [];
  return [];
}

export function buildComplaintBody(
  issue: Issue, facts: RightFacts, audience: 'business' | 'regulator',
): string {
  const today = new Date().toISOString().slice(0, 10);
  const hooks = hooksFor(facts.market, issue.domain, issue.id);
  const toLine = audience === 'business'
    ? `TO: ${facts.business.trim() || '(the business — exact legal/trading name)'}`
    : `TO: The responsible regulator for ${issue.domain.replace(/_/g, ' & ')} (via the channel in the Petty ladder — see generated plan)`;
  const divider = '──────────────────────────────────────────────────';
  return [
    'PETTY — COMPLAINT BODY (generated on this device; the facts are yours)',
    `Generated: ${today} · Market: ${facts.market}${facts.division ? ` · ${facts.division}` : ''} · Audience: ${audience}`,
    '',
    toLine,
    `RE: ${issue.label} — ${issue.sub}`,
    divider,
    '',
    'THE FACTS',
    ` 1. Who: ${facts.business.trim() || '(name the business/branch/office)'}`,
    ` 2. When: ${facts.date.trim() || '(date(s) of the incident)'}`,
    ` 3. What happened: ${facts.what.trim() || '(what was promised, what happened, dates, amounts, names — one fact per line)'}`,
    facts.amount?.trim() ? ` 4. Loss quantified: ${facts.amount.trim()}` : ' 4. Loss quantified: (put a number to it — refunds, excess charges, expenses)',
    facts.outcome?.trim() ? ` 5. What I want: ${facts.outcome.trim()}` : ' 5. What I want: (refund / repair / replacement / correction / reconnection / apology)',
    '',
    ...(hooks.length
      ? ['THE LAW INVOLVED (verified by Petty for this market/sector)', ...hooks.map(h => ` - ${h}`), '']
      : ['THE LAW INVOLVED', ' (none cited — Petty has no verified instrument for this market/sector yet; the letter stands on the facts alone)', '']),
    'WHAT I ASK OF YOU',
    ' 1. Acknowledge this complaint in writing with a reference number within your published service standard.',
    ' 2. Put right the loss quantified above (or explain precisely why not, in writing, and by when).',
    ' 3. If you reject this complaint, give your final written response stating the reasons and the route to appeal/ombudsman — that document is what escalations are built on.',
    '',
    'EVIDENCE HELD',
    ' - Receipts/contracts/invoices — attached or available on request',
    ' - Photographs/screenshots (dated) — attached or available on request',
    ' - Correspondence (your replies or silence) — attached or available on request',
    '',
    'I make this complaint truthfully and in good faith. This letter is information, not legal or financial advice, and creates no such relationship. Petty guarantees nothing about its outcome.',
    '',
    '(Your name, address, phone, email and signature — complete before sending)',
  ].join('\n');
}
