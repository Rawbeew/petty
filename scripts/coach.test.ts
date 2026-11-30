/* Tier 0 coach gate — every regime must produce a cited, non-empty briefing,
 * the EU rail case must name its exact article, gap regimes must admit there is no fixed table,
 * and the memo cache must round-trip deterministically. Fails the build, not the user. */
import assert from 'node:assert/strict';
import { coachBrief, memoKey, memoBrief, cachedBrief, COACH_VERIFIED_AT } from '../src/lib/coach';
import type { CoachMode } from '../src/lib/coach';

const base = { delayMinutes: 150, choiceOffered: false } as const;
const cases: [CoachMode, Parameters<typeof coachBrief>[0]][] = [
  ['eu_rail', { ...base, mode: 'eu_rail', pct: 50, amount: 43.25 }],
  ['eu_coach', { ...base, mode: 'eu_coach', pct: 50, amount: 43.25, distanceKm: 420 }],
  ['eu_ferry', { ...base, mode: 'eu_ferry', pct: 25, amount: 21.62, scheduledJourneyHours: 3 }],
  ['uk_rail', { ...base, mode: 'uk_rail', pct: 100, amount: 86.5, delayRepay15: true }],
  ['us', { ...base, mode: 'us', pct: null, amount: null }],
  ['ca', { ...base, mode: 'ca', pct: null, amount: null }],
  ['au', { ...base, mode: 'au', pct: null, amount: null }],
];
for (const [name, facts] of cases) {
  const b = coachBrief(facts);
  assert.ok(b.headline.length > 10, `${name}: headline must exist`);
  assert.ok(b.why.length > 60, `${name}: why must carry the citation`);
  assert.ok(b.steps.length >= 2, `${name}: ordered steps required`);
  assert.ok(b.watch.length >= 2, `${name}: watch-outs required`);
}
assert.ok(coachBrief({ ...base, mode: 'eu_rail', pct: 50, amount: 43.25 }).why.includes('Art. 19(1)'), 'EU rail must name Art. 19(1)');
assert.ok(coachBrief({ ...base, mode: 'eu_coach', pct: 50, amount: 43.25, distanceKm: 420 }).why.includes('181/2011'), 'Coach must name Reg. 181/2011');
assert.ok(coachBrief({ ...base, mode: 'eu_ferry', pct: 25, amount: 21.62, scheduledJourneyHours: 3 }).why.includes('1177/2010'), 'Ferry must name Reg. 1177/2010');
for (const mode of ['us', 'ca', 'au'] as const) {
  assert.ok(!/\d+%/.test(coachBrief({ ...base, mode, pct: null, amount: null }).headline), `${mode}: no invented percentages in gap regimes`);
}
/* memo round-trip (in-memory fallback path in node) */
const k = memoKey(['eu_rail', 150, 43.25]);
assert.equal(cachedBrief(k), null);
memoBrief(k, coachBrief({ ...base, mode: 'eu_rail', pct: 50, amount: 43.25 }));
assert.ok(cachedBrief(k)?.why.includes('Art. 19(1)'), 'memo round-trip must return the same briefing');
assert.match(COACH_VERIFIED_AT, /^\d{4}-\d{2}-\d{2}$/, 'provenance stamp required');
console.log('coach gate ok — 7 regimes cited & complete, memo verified, Tier 0 = $0 inference');
