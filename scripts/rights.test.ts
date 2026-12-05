/* Petty — Rights Engine gate: the data itself must obey the doctrine the UI will rely on.
 * Citation or silence; no fabrication; no implied verification. Fails the build, not the user. */
import assert from 'node:assert/strict';
import { RIGHTS_VERIFIED_AT } from '../src/data/rights';
import { NG_RIGHTS, NG_DOMAINS } from '../src/data/ng';
import { NG_STATES, NG_STATE_ENTRIES, assertNgStatesComplete } from '../src/data/ngStates';
import { WORLD_COUNTRIES, WORLD_SUPPLEMENTS, CONTINENT_INDEX, WORLD_TOTAL, WORLD_BY_CONTINENT } from '../src/data/world';
import { REGULATORS, REGULATORS_TOTAL, SIGNATURE_REGULATORS, assertCatalogueIntegrity } from '../src/data/regulators';

const RIGHTS_DIRS = ['energy_utilities', 'banking_financial', 'telecommunications', 'transport', 'food_product_safety', 'employment_wages', 'housing_tenancy', 'consumer_contracts', 'public_services', 'data_privacy', 'environment_noise', 'tax_debt'] as const;

// ---- World registry: complete coverage, zero silent gaps ----
assert.ok(WORLD_TOTAL >= 195, `worldwide registry must list ≥195 jurisdictions, got ${WORLD_TOTAL}`);
const ids = new Set(WORLD_COUNTRIES.map(c => c.iso2));
assert.equal(ids.size, WORLD_COUNTRIES.length, 'duplicate iso2 in WORLD_COUNTRIES');
for (const continent of ['Africa', 'Americas', 'Europe', 'Asia', 'Oceania'] as const) {
  assert.ok(CONTINENT_INDEX[continent].length > 0, `continent ${continent} must not be empty`);
  assert.equal(WORLD_BY_CONTINENT[continent], CONTINENT_INDEX[continent].length, `index mismatch for ${continent}`);
}
assert.ok(WORLD_SUPPLEMENTS.length >= 10, 'supplemental territories must be listed (Hong Kong, Puerto Rico, Crown Dependencies…)');
const implied = Object.values(WORLD_BY_CONTINENT).reduce((a, b) => a + b, 0);
assert.equal(implied, WORLD_TOTAL, 'continent tallies must equal the registry total');
// Nigeria pilot, launch ring and EU framework are all present and labelled
for (const [iso2, status] of [['NG', 'content-started'], ['US', 'launch-ring'], ['GB', 'launch-ring'], ['CA', 'launch-ring'], ['AU', 'launch-ring'], ['DE', 'eu-framework'], ['FR', 'eu-framework'], ['JP', 'scaffold'], ['BR', 'scaffold'], ['AE', 'scaffold'], ['ZA', 'scaffold']] as const) {
  const found = WORLD_COUNTRIES.find(c => c.iso2 === iso2);
  assert.ok(found, `${iso2} missing from the worldwide registry`);
  assert.equal(found.packStatus, status, `${iso2} must remain labelled ${status} until primary-verified`);
}

// ---- Nigeria federal: documented entries must carry law + verified channel ----
for (const e of NG_RIGHTS) {
  if (e.status === 'documented') {
    assert.ok(e.legalBasis.length > 0, `${e.id}: documented but no legalBasis`);
    assert.equal(e.verifiedAt, RIGHTS_VERIFIED_AT, `${e.id}: documented without a matching verifiedAt stamp`);
    assert.ok(['verified-200', 'bot-walled'].includes(e.regulatorUrlStatus), `${e.id}: documented but regulator URL not live/known`);
  }
  if (e.status === 'unverified') {
    assert.equal(e.verifiedAt, null, `${e.id}: unverified status but carries a verifiedAt date — forbidden`);
    assert.equal(e.legalBasis.length, 0, `${e.id}: unverified status but quotes a "legal basis" — forbidden`);
  }
}
assert.deepEqual(new Set(NG_DOMAINS.map(d => d.id)), new Set(RIGHTS_DIRS), 'NG_DOMAINS must cover exactly the 12 RightsDomain ids');

// ---- Nigeria states: 36 states + FCT, everything unverified ----
assertNgStatesComplete();
assert.equal(NG_STATES.length, 37, '36 states + FCT required');
assert.equal(new Set(NG_STATES.map(s => s.name)).size, 37, 'duplicate state names');
for (const e of NG_STATE_ENTRIES) {
  assert.equal(e.status, 'unverified', `${e.id}: state layer must stay unverified until primary-verified`);
  assert.equal(e.verifiedAt, null, `${e.id}: state layer carries an invented verification stamp`);
}
assert.equal(new Set(NG_STATE_ENTRIES.map(e => e.id)).size, NG_STATE_ENTRIES.length, 'duplicate NG state entry ids');

// ---- Regulator catalogue: registry integrity + obscurity commitment ----
assertCatalogueIntegrity();
assert.ok(REGULATORS_TOTAL >= 180, `catalogue too thin to honour the brief (obscure regulators included): got ${REGULATORS_TOTAL}`);
assert.ok(SIGNATURE_REGULATORS.length >= 60, `the "unknown but load-bearing" tier must be rich: got ${SIGNATURE_REGULATORS.length}`);
const regIds = new Set(REGULATORS.map(r => r.id));
assert.equal(regIds.size, REGULATORS.length, 'duplicate regulator ids');
const MARKETS = new Set(REGULATORS.map(r => r.market));
for (const m of ['US', 'GB', 'EU', 'NG', 'AE', 'DE', 'FR', 'IT', 'ES', 'IN', 'CN', 'JP', 'KR', 'MX', 'BR', 'ZA', 'CA', 'AU', 'NZ']) {
  assert.ok(MARKETS.has(m), `regulator catalogue missing market ${m}`);
}
// Signature entries span continents — not just Nigeria/US/UK/EU
const sigMarkets = new Set(SIGNATURE_REGULATORS.map(r => r.market));
for (const m of ['US', 'GB', 'NG', 'AE', 'IN', 'TR', 'BR', 'CA', 'AU', 'ES', 'EE']) {
  assert.ok(sigMarkets.has(m), `signature tier missing ${m} — obscurity must be global, not just scarcity in one market`);
}
// Nothing invented: no placeholder text anywhere; URLs are https or absent
for (const r of REGULATORS) {
  assert.ok(!/example\.|lorem|placeholder|todo/i.test(`${r.name} ${r.url ?? ''} ${r.note ?? ''}`), `${r.id}: placeholder artifact`);
  if (r.url) assert.ok(r.url.startsWith('https://'), `${r.id}: non-https URL`);
}

console.log(`rights gate ok — ${WORLD_TOTAL + WORLD_SUPPLEMENTS.length} jurisdictions catalogued; ${REGULATORS_TOTAL} regulators catalogued (${SIGNATURE_REGULATORS.length} signature/obscure tier); NG: 1 federal pilot + ${NG_STATES.length} states + FCT`);

// ---- Issue taxonomy + route planner: the user-facing promise ----
import { ISSUES, ISSUE_COUNT, issueById } from '../src/data/issues';
import { PORTAL_GUIDES } from '../src/data/portalGuides';
import { buildRightsPlan, searchIssues, SUBDIVISIONS, WORLD_FLAT, NG_DOMAIN_HOOKS } from '../src/lib/rightsRoute';
import { buildComplaintBody } from '../src/lib/rightsLetters';
import { RIGHTS_VERIFIED_AT as V } from '../src/data/rights';
import type { Issue } from '../src/data/issues';
const needIssue = (id: string): Issue => { const i = issueById(id); assert.ok(i != null, id); return i; };
const sub = (k: 'NG' | 'US' | 'AU' | 'CA') => { const v = SUBDIVISIONS[k]; assert.ok(v, k); return v; };

assert.ok(ISSUE_COUNT >= 40, `issue taxonomy must be rich (user: "add them"): got ${ISSUE_COUNT}`);
assert.equal(new Set(ISSUES.map(i => i.id)).size, ISSUES.length, 'duplicate issue ids');
assert.equal(searchIssues('bill').some(i => i.id === 'ng-energy-bill'), true, 'ng bill search must find the energy lane');
assert.equal(searchIssues('sick').some(i => i.id === 'food-poisoning'), true, 'sick must find food poisoning');
assert.ok(subdivisionsCheck());
function subdivisionsCheck(): boolean {
  return sub('NG').length === 37 && sub('US').length === 51 && sub('AU').length === 8 && sub('CA').length === 13 && WORLD_FLAT.length >= 197;
}

// Nigeria: federal ladder applies in Oyo without building a state-silo
const ngPlan = buildRightsPlan('NG', 'ng-energy-bill', 'Oyo');
assert.ok(ngPlan, 'NG plan must build');
assert.equal(ngPlan.ladder[0]?.level, 'company', 'company first, always');
assert.equal(ngPlan.ladder.at(-1)?.level, 'court', 'court is always the final rung');
assert.ok(ngPlan.ladder.some(s => s.status === 'documented' && s.name.includes('NERC')), 'NERC documented rung present');
assert.ok(ngPlan.ladder.length >= 3, 'NG energy ladder must have company → regulator → court');

// Lagos LASCOPA lane activates ONLY for Lagos consumer/food matters
const lagPlan = buildRightsPlan('NG', 'consumer-no-refund', 'Lagos');
assert.ok(lagPlan?.ladder.some(s => s.name.includes('LASCOPA')), 'Lagos food/consumer must route through LASCOPA');
const noLag = buildRightsPlan('NG', 'consumer-no-refund', 'Kano');
assert.ok(!noLag?.ladder.some(s => s.name.includes('LASCOPA')), 'LASCOPA must not leak into Kano');
// Oyo tenancy lane
const oyoPlan = buildRightsPlan('NG', 'housing-eviction', 'Oyo');
assert.ok(oyoPlan?.ladder.some(s => s.name.includes('Recovery of Premises') || s.name.includes('Ministry of Justice')), 'Oyo tenancy lane present');

// US: CFPB + state AG with the 2026-11-26 audit URL
const usPlan = buildRightsPlan('US', 'bank-unauthorised-debit', 'NY');
assert.ok(usPlan?.ladder.some(s => s.guideId === 'us-cfpb' && s.status === 'documented'), 'CFPB documented rung missing');
const hostOf = (u: string | undefined): string => { try { return u ? new URL(u).hostname : ''; } catch { return ''; } };
assert.ok(usPlan?.ladder.some(s => s.name.includes('New York') && hostOf(s.url) === 'ag.ny.gov'), 'NY AG lane with audited URL missing');

// GB: firm → FOS with the FCA-verified 8-week / 6-month frame
const gbPlan = buildRightsPlan('GB', 'bank-failed-transfer', null);
const fos = gbPlan?.ladder.find(s => s.guideId === 'gb-fos');
assert.ok(fos, 'FOS rung missing in GB bank plan');
assert.equal(fos.status, 'documented');
assert.match(fos.how, /8 weeks/);

// Canada Québec: Law 25 goes to the CAI, not the federal OPC
const qcPlan = buildRightsPlan('CA', 'data-breach', 'QC');
assert.ok(qcPlan?.ladder.some(s => s.name.includes('CAI')), 'QC privacy must route to CAI');
const onPlan = buildRightsPlan('CA', 'data-breach', 'ON');
assert.ok(onPlan?.ladder.some(s => s.name.includes('OPC')), 'Federal privacy must route to OPC');

// Australia energy: state ombudsman named, OFC guide present
const auPlan = buildRightsPlan('AU', 'energy-outage', 'VIC');
assert.ok(auPlan?.ladder.some(s => s.name.toLowerCase().includes('ombud')), 'AU energy ombudsman rung missing');

// EU member state: framework hooks, never scaffold
const dePlan = buildRightsPlan('DE', 'consumer-defective', null);
const deCons = dePlan?.ladder.find(s => s.guideId === 'eu-eccs' || s.name.toLowerCase().includes('consumer'));
assert.ok(deCons, 'DE consumer lane missing');
// Scaffold market: honest placeholder, generic guide, never silence
const jpPlan = buildRightsPlan('JP', 'consumer-no-refund', null);
assert.ok(jpPlan?.ladder.some(s => s.status === 'unverified' && s.strategy === 'researching'), 'JP scaffold step missing');

// Every portal guide is real and actionable (or honest about being unreachable)
for (const [id, g] of Object.entries(PORTAL_GUIDES)) {
  assert.ok(g.steps.length >= 4, `${id}: guide needs ≥4 steps`);
  assert.ok(g.attach.length >= 2, `${id}: guide must list what to attach`);
  assert.ok(g.script.length >= 30, `${id}: guide must carry a paste-able script`);
  for (const s of g.steps) assert.ok(!/example\.com|lorem/i.test(s), `${id}: placeholder in steps`);
}
// Verified regulators must come with a guide (allowlist = channel is a court/arbitration or firm-first)
const GUIDE_ALLOWLIST = new Set(['gb-fca', 'ng-nicn', 'eu-eccs', 'eu-cpc', 'eu-solvit', 'eu-edpb']);
for (const r of REGULATORS.filter(r => r.verifiedAt === V)) {
  if (GUIDE_ALLOWLIST.has(r.id)) continue;
  assert.ok((r.id in PORTAL_GUIDES) || r.note?.includes('→'), `${r.id}: verified 2026-11-29 but carries no portal guide`);
}

// Letters: citations appear only where verified; NG letter carries the right hooks
const fccpcBody = buildComplaintBody(needIssue('consumer-no-refund'), { market: 'NG', business: 'Shoprite', date: '2026-10-01', what: 'Bought a cracked blender; refused refund' }, 'business');
assert.match(fccpcBody, /FCCPA 2018|Federal Competition and Consumer Protection Act 2018/);
const jpBody = buildComplaintBody(needIssue('consumer-no-refund'), { market: 'JP', business: 'Local store', date: '2026-10-01', what: 'Defective item' }, 'business');
assert.match(jpBody, /no verified instrument/);
assert.doesNotMatch(jpBody, /Consumer Rights Act/);
const gbBody = buildComplaintBody(needIssue('flight-disrupted'), { market: 'GB', business: 'Meridian Air', date: '2026-11-01', what: 'Flight cancelled, rerouted next day' }, 'business');
assert.match(gbBody, /UK261|SI 2019\/278/);
const letterForbidden = buildComplaintBody(needIssue('housing-eviction'), { market: 'NG', division: 'Oyo', business: 'Landlord', date: '2026-11-01', what: 'Lockout' }, 'business');
assert.doesNotMatch(letterForbidden, /90 days|Recovery of Premises/); // NEVER print the disputed notice period

// Domain hooks map covers the 12 domains
assert.equal(Object.keys(NG_DOMAIN_HOOKS).length, 12);

console.log('rights planner ok — ladder resolution, guides, letter citation gates all enforced');
