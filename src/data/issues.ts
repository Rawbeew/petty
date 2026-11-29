/* Petty — the global problem taxonomy. What the user says happened, mapped to the legal domain.
 * ~48 issues across the 12 domains. Every issue resolves through src/lib/rightsRoute.ts.
 * Deterministic keyword hints — no LLM. Labels favour the user's own words. */
import type { RightsDomain } from './rights';

export interface Issue {
  id: string;
  domain: RightsDomain;
  label: string;
  sub: string;
  keywords: string[];
  /** urgent = illness/injury/tokens — surface medical/emergency guidance first */
  urgent?: boolean | undefined;
}

const I = (id: string, domain: RightsDomain, label: string, sub: string, keywords: string[], urgent?: boolean): Issue =>
  ({ id, domain, label, sub, keywords, urgent });

export const ISSUES: Issue[] = [
  // ── energy & utilities
  I('ng-energy-bill', 'energy_utilities', 'Wrong or estimated bill I dispute', 'metered/unmetered, inflated, unexplained', ['bill', 'estimated', 'meter', 'charged', 'estimate', 'ibedc', 'nerc', 'disco', 'tariff']),
  I('energy-disconnected', 'energy_utilities', 'Cut off while I had a complaint pending', 'power or water cut without due process', ['disconnect', 'cut off', 'no light', 'blackout', 'reconnect', 'outage']),
  I('energy-meter', 'energy_utilities', 'Meter not installed / faulty meter ignored', 'delayed installation, MAP purchase, faulty meter', ['meter', 'instal', 'faulty', 'map']),
  I('energy-outage', 'energy_utilities', 'No power/water for days, nobody responds', 'persistent outage; failed supply', ['outage', 'no light', 'power', 'blackout', 'supply']),

  // ── banking & financial
  I('bank-unauthorised-debit', 'banking_financial', 'Money left my account without my OK', 'unauthorised debit/transfer, fraud', ['fraud', 'unauthorised', 'unauthorized', 'debit', 'hacked', 'scam', 'my account']),
  I('bank-failed-transfer', 'banking_financial', 'Transfer failed but money vanished', 'reversed/stuck/pending transfers', ['transfer', 'failed', 'stuck', 'pending', 'reversed', 'disappeared']),
  I('bank-unfair-loan', 'banking_financial', 'Loan/deduction larger than agreed', 'overcharges, fees, excess interest, insurance add-ons', ['loan', 'deduction', 'fee', 'interest', 'charge', 'overcharge']),
  I('debt-collector', 'banking_financial', 'Debt collector harassing me', 'calls at night, threats, wrong debt', ['debt', 'collector', 'harass', 'threat', 'garnish', 'validate', 'fdcpa']),
  I('financial-debanking', 'banking_financial', 'My account was closed because of who I am', 'debanking over protected views', ['debank', 'closed my account', 'frozen', 'terminated account']),

  // ── telecommunications
  I('telecom-bill-shock', 'telecommunications', 'Bill far bigger than promised', 'bundle price rises, hidden charges', ['bill', 'charged', 'fee', 'roaming', 'early termination', 'bundle']),
  I('telecom-service', 'telecommunications', 'Persistent bad service, nothing fixed', 'dropped calls, no signal, dead fault-line, broadband dead', ['signal', 'service', 'dropped', 'network', 'internet', 'broadband', 'coverage']),
  I('telecom-subscription-trap', 'telecommunications', 'Subscription I never agreed to', 'cramming, premium SMS, auto-renew traps', ['subscription', 'renew', 'premium', 'cram', 'slamm', 'charge']),
  I('telecom-contract', 'telecommunications', 'Contract won\'t let me leave', 'early-termination fees, porting blocks', ['contract', 'terminate', 'leave', 'port', 'cancel']),

  // ── transport
  I('flight-disrupted', 'transport', 'Flight cancelled, delayed or overbooked', 'reroute, refund, meals, hotel', ['flight', 'airline', 'cancel', 'delay', 'overbook', 'denied boarding']),
  I('transport-overcharge', 'transport', 'Ticket/fare dispute', 'taxi, bus, rail, ride-hail overcharging', ['ticket', 'fare', 'overcharge', 'taxi', 'bus', 'rail', 'uber', 'bolt']),

  // ── food & product safety
  I('food-poisoning', 'food_product_safety', 'I got sick after eating', 'restaurant or food product illness', ['food poison', 'sick', 'vomit', 'diarr', 'stomach', 'e coli', 'salmonella', 'norovirus'], true),
  I('food-expired', 'food_product_safety', 'Expired / spoilt food sold to me', 'mould, bad cans, short dates', ['expired', 'spoilt', 'mold', 'mould', 'bad', 'use by']),
  I('product-counterfeit', 'food_product_safety', 'Fake/counterfeit product', 'drugs, cosmetics, parts, certificates', ['fake', 'counterfeit', 'forged', 'imitation', 'drugs']),
  I('product-unsafe', 'food_product_safety', 'Product hurt me or could hurt someone', 'fire, shock, collapse, injury', ['fire', 'shock', 'explode', 'burn', 'defect', 'recall', 'injury'], true),

  // ── employment & wages
  I('wages-unpaid', 'employment_wages', 'Unpaid / underpaid wages', 'missing pay, below minimum, overtime unpaid', ['wage', 'pay', 'salary', 'overtime', 'minimum wage', 'paycheck']),
  I('wages-final-pay', 'employment_wages', 'Final paycheck withheld', 'termination, final salary, gratuity', ['final pay', 'last check', 'severance', 'termination', 'gratuity']),
  I('employment-unlawful-dismissal', 'employment_wages', 'Fired unfairly / without process', 'retaliation, discrimination, no hearing', ['fired', 'dismiss', 'termination', 'retaliat', 'discriminat']),
  I('employment-unsafe', 'employment_wages', 'Unsafe workplace, nothing done', 'injuries, no PPE, hazards ignored', ['unsafe', 'injury', 'ppe', 'hazard', 'condition']),

  // ── housing & tenancy
  I('housing-eviction', 'housing_tenancy', 'Illegal eviction / lockout', 'evicted without court order, locked out', ['evict', 'lockout', 'out of my home', 'quit notice']),
  I('housing-deposit', 'housing_tenancy', 'Deposit not returned', 'withheld by landlord/agent', ['deposit', 'rent advance', 'refund', 'withhold']),
  I('housing-habitability', 'housing_tenancy', 'Landlord won\'t fix serious hazards', 'mold, leak, wiring, no water/toilet', ['mold', 'leak', 'repair', 'hazard', 'no water']),
  I('housing-rent-rise', 'housing_tenancy', 'Rent raised unlawfully', 'mid-term hike, no notice, above cap', ['rent', 'increase', 'raise', 'hike', 'notice']),

  // ── contracts & retail
  I('consumer-no-refund', 'consumer_contracts', 'Refund refused for bad goods', 'substandard goods, refused return', ['refund', 'return', 'substandard', 'warranty', 'repair']),
  I('consumer-mislabelled', 'consumer_contracts', 'Misleading labels / adverts', 'false claims, hidden ingredients', ['label', 'advert', 'mislead', 'false claim', 'ingredient']),
  I('consumer-unfair-terms', 'consumer_contracts', 'Contract terms I never agreed to', 'fine print, hidden fees, auto-renewal', ['terms', 'fine print', 'hidden fee', 'auto renew', 'clause']),
  I('consumer-defective', 'consumer_contracts', 'Defective goods — nothing works', 'broken on arrival, dead on delivery', ['defective', 'broken', 'dead on arrival', 'doa', 'faulty']),
  I('online-dispute', 'consumer_contracts', 'Online shopping gone wrong', 'never delivered, fake seller, CBT gone', ['online', 'seller', 'deliver', 'marketplace', 'store']),

  // ── public services
  I('public-waste', 'public_services', 'Refuse / sanitation not collected', 'markets, drains, refuse dumps', ['waste', 'refuse', 'sanitation', 'drainage', 'dump']),
  I('public-market-permit', 'public_services', 'Market stall / permit problems', 'market disputes, permit seizures', ['market', 'permit', 'stall', 'ticket', 'levy']),
  I('public-bureaucracy', 'public_services', 'Government office refusing to serve me', 'extortion, delay, lost files', ['office', 'extortion', 'delay', 'government', 'ministry', 'permit']),

  // ── data & privacy
  I('data-breach', 'data_privacy', 'My personal data was leaked or misused', 'breach, sold data, doxxing', ['breach', 'leak', 'personal data', 'sold my', 'doxx']),
  I('data-marketing', 'data_privacy', 'Spam calls/texts/emails I never agreed to', 'unsolicited marketing', ['spam', 'telemarketing', 'text', 'call', 'email', 'unsolicited', 'marketing']),
  I('data-access-ignored', 'data_privacy', 'Access/erasure request ignored', 'GDPR/NDPA-type request stonewalled', ['access', 'delete', 'erase', 'request', 'opt out']),

  // ── environment & noise
  I('env-noise', 'environment_noise', 'Noise pollution — club, generator, church', 'unbearable noise at night', ['noise', 'loud', 'generator', 'club', 'church', 'mosque', 'music']),
  I('env-pollution', 'environment_noise', 'Fumes / waste / smoke affecting me', 'factory effluent, burning, dumping', ['fumes', 'smoke', 'effluent', 'waste', 'burn', 'dump', 'gas']),

  // ── tax & debt
  I('tax-dispute', 'tax_debt', 'I disagree with a tax assessment', 'wrong demand, double assessment', ['tax', 'assessment', 'firs', 'lirs', 'vat', 'demand notice']),
];

export const ISSUE_COUNT = ISSUES.length;
export const issueById = (id: string): Issue | undefined => ISSUES.find(i => i.id === id);
