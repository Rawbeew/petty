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

console.log('doctrine: all static assertions passed');
