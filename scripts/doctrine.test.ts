/* Petty — doctrine static checks: the repo itself must never reintroduce fabrication.
 * These fail the gate, not the user experience. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const live = readFileSync(join(root, 'src/lib/live.ts'), 'utf8');
const signals = readFileSync(join(root, 'src/data/signals.ts'), 'utf8');
const statutes = readFileSync(join(root, 'src/statutes.ts'), 'utf8');

// 1. No synthetic geography anywhere in the live-feed module
assert.ok(!/\bjitter\s*\(/.test(live), 'live.ts must not contain a jitter() — fabricated geography is banned');
assert.ok(!live.includes('national centroid'), 'live.ts must not mention national centroids');

// 2. No synthetic "now" fallback timestamps in signal construction paths
assert.ok(!/\?\?\s*new Date\(\)\.toISOString\(\)/.test(live), 'live.ts must not default publishedAt to now()');
assert.ok(!/publishedAt:\s*new Date\(\)\.toISOString\(\)/.test(live), 'live.ts must not publish now() as a signal date');

// 3. Geometry provenance is explicit in the wire type
assert.ok(/lat:\s*number\s*\|\s*null/.test(signals), 'SafetySignal.lat must be nullable (provenance contract)');

// 4. Legal citations — the exact mistakes this audit closed
assert.ok(!statutes.includes('§ 254.6) — the'), 'domestic cap must cite § 254.4 (liability), not § 254.6 (periodic adjustments)');
assert.ok(!statutes.includes('Part 254 — automatic'), 'bag-fee refund rule is Part 260, not Part 254');
assert.ok(statutes.includes('260.5'), 'statutes must cite 14 CFR § 260.5 for the bag-fee refund');
assert.ok(statutes.includes('254.4'), 'statutes must cite § 254.4 for the domestic liability cap');
assert.ok(statutes.includes('SI 2019/278'), 'UK261 must cite its UK instrument');
assert.ok(statutes.includes('£${ukComp.pounds}'), 'UK261 amounts render in sterling');
assert.ok(!statutes.includes('EU261/UK261'), 'stale conflated EU261/UK261 citation must be gone');

// 5. Transport statutes — fixed compensation article is 19, across all three EU regimes
const transport = readFileSync(join(root, 'src/transport.ts'), 'utf8');
assert.ok(!transport.includes('Art. 17'), 'the compensation articles are Art. 19 (2021/782 rail, 181/2011 coach, 1177/2010 ferry) — Art. 17 is liability, not fixed comp');
assert.ok(transport.includes('Art. 19(1)'), 'transport must cite the Art. 19(1) compensation bands');
assert.ok(transport.includes('181/2011'), 'coach engine must cite Reg. (EU) 181/2011');
assert.ok(transport.includes('1177/2010'), 'ferry engine must cite Reg. (EU) 1177/2010');
assert.ok(transport.includes('2021/782'), 'rail engine must cite Reg. (EU) 2021/782');
assert.ok(transport.includes('National Rail Conditions of Travel'), 'UK Delay Repay must be labelled the NRCoT scheme — never "statute"');
assert.ok(transport.includes('TRANSPORT_VERIFIED_AT = '), 'transport citations must carry a verifiedAt stamp');

console.log('doctrine: all static assertions passed');
