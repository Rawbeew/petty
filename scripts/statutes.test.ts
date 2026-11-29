import assert from 'node:assert/strict';
import { usDotFeeRefundEligible, eu261, uk261, apprLargeCarrier, apprCompensation, montrealNotice, MONTREAL_CAP_SDR, USD_PER_SDR_CAP, SDR_TO_USD, assessLuggage, luggageLetter, namePermutations, addressPermutations, claimTargets } from '../src/statutes';

// US DOT boundary math (12h domestic / 15h intl<=12h / 30h intl>12h)
assert.equal(usDotFeeRefundEligible({ route: 'us_domestic', delayHours: 11.99 }).eligible, false);
assert.equal(usDotFeeRefundEligible({ route: 'us_domestic', delayHours: 12 }).eligible, true);
assert.equal(usDotFeeRefundEligible({ route: 'us_international_le12', delayHours: 14.99 }).eligible, false);
assert.equal(usDotFeeRefundEligible({ route: 'us_international_le12', delayHours: 15 }).eligible, true);
assert.equal(usDotFeeRefundEligible({ route: 'us_international_gt12', delayHours: 29.99 }).eligible, false);
assert.equal(usDotFeeRefundEligible({ route: 'us_international_gt12', delayHours: 30 }).eligible, true);
assert.equal(usDotFeeRefundEligible({ route: 'us_domestic', delayHours: 12 }).threshold, 12);

// EU261 tiers: 250 / 400 / 600 — incl. intra-Community >1,500 km = €400 (Art. 7(1)(b))
assert.equal(eu261(1200).euros, 250);
assert.equal(eu261(2000).euros, 400);
assert.equal(eu261(6000).euros, 600);
assert.equal(eu261(1500).euros, 250);
assert.equal(eu261(3500).euros, 400);
assert.equal(eu261(6000, true).euros, 400, 'intra-Community >3,500 km stays €400 (Art. 7(1)(b))');
assert.equal(eu261(1200, true).euros, 250);

// UK261 mirrors the bands in GBP, never euros (SI 2019/278)
assert.equal(uk261(1200).pounds, 220);
assert.equal(uk261(2000).pounds, 350);
assert.equal(uk261(6000).pounds, 520);
assert.equal(uk261(3500).pounds, 350);

// CTA APPR large-carrier: 0 / 400 / 700 / 1000 CAD
assert.deepEqual([apprLargeCarrier(2.9).cad, apprLargeCarrier(3).cad, apprLargeCarrier(6).cad, apprLargeCarrier(9).cad], [0, 400, 700, 1000]);

// APPR: cause gate — compensation only within carrier control & not safety-related
assert.deepEqual([apprCompensation(2.9).cad, apprCompensation(3).cad, apprCompensation(6).cad, apprCompensation(9).cad], [0, 400, 700, 1000]);
assert.deepEqual([apprCompensation(3, 'small').cad, apprCompensation(6, 'small').cad, apprCompensation(9, 'small').cad], [125, 250, 500]);

// Montreal windows + cap — Art. 31(4) is a BAR, not a presumption
assert.equal(montrealNotice('damaged').days, 7);
assert.equal(montrealNotice('delayed').days, 21);
assert.ok(/NO ACTION shall lie/i.test(montrealNotice('damaged').consequence), 'Montreal notice must state the Art. 31(4) bar');
assert.ok(montrealNotice('damaged').consequence.includes('fraud'));
assert.equal(MONTREAL_CAP_SDR, 1519);
assert.equal(USD_PER_SDR_CAP, Math.round(MONTREAL_CAP_SDR * SDR_TO_USD)); /* derives from the live constant — bump SDR_VERIFIED_AT, not magic numbers */

// Full assessment composes (US domestic, delayed, 13h late, € — defaults)
const a = assessLuggage({ route: 'us_domestic', distanceKm: 900, delayHours: 13, flightHours: 5, arrivalDelayHours: 0, interimExpensesUsd: 140, damaged: false, delayed: true, airline: 'TestAir', pnr: 'X7KQ2L' });
assert.equal(a.feeRefund?.eligible, true);
assert.equal(a.euComp, null);
assert.ok(a.checklist.length >= 5);
assert.ok(a.headline.includes('12h'));

// EU route assessment
const b = assessLuggage({ route: 'eu', distanceKm: 2200, delayHours: 4, flightHours: 3, arrivalDelayHours: 3.5, interimExpensesUsd: 100, damaged: false, delayed: true, airline: 'EuroAir', pnr: 'P1' });
assert.equal(b.feeRefund, null);
if (b.euComp === null) throw new Error('euComp missing for EU route');
assert.equal(b.euComp.euros, 400);
assert.equal(b.euComp.payable, true);
assert.equal(b.euComp.reduced50, null);
assert.equal(b.ukComp, null);

// EU long-haul, arrival 3.5h late → payable, halved to €300 (Art. 7(2)(c))
const c = assessLuggage({ route: 'eu', distanceKm: 6000, delayHours: 2, flightHours: 8, arrivalDelayHours: 3.5, interimExpensesUsd: 0, damaged: false, delayed: true, airline: 'EuroAir', pnr: 'P2' });
if (c.euComp === null) throw new Error('euComp missing for EU long-haul');
assert.equal(c.euComp.euros, 600);
assert.equal(c.euComp.reduced50, 300);
// EU intra-Community long-haul: €400, halved only in the same 3–4h window → €200
const d = assessLuggage({ route: 'eu', distanceKm: 6000, delayHours: 2, flightHours: 8, arrivalDelayHours: 3.5, interimExpensesUsd: 0, damaged: false, delayed: true, airline: 'EuroAir', pnr: 'P3', intraCommunity: true });
if (d.euComp === null) throw new Error('euComp missing for intra-EU route');
assert.equal(d.euComp.euros, 400);
assert.equal(d.euComp.reduced50, 200);

// UK route: GBP amounts, never euros; demand letter cites UK261 / SI 2019/278
const e = assessLuggage({ route: 'uk', distanceKm: 6000, delayHours: 2, flightHours: 9, arrivalDelayHours: 4.5, interimExpensesUsd: 0, damaged: false, delayed: true, airline: 'BritAir', pnr: 'U1' });
if (e.ukComp === null) throw new Error('ukComp missing for UK route');
assert.equal(e.ukComp.pounds, 520);
assert.equal(e.ukComp.payable, true);
assert.equal(e.euComp, null);
const ukLetter = luggageLetter({ route: 'uk', distanceKm: 6000, delayHours: 2, flightHours: 9, arrivalDelayHours: 4.5, interimExpensesUsd: 0, damaged: false, delayed: true, airline: 'BritAir', pnr: 'U1', flightNo: 'BA 249', bagTag: '1250 0700 088', address: '1 Example Street, London', passengerName: 'Ada Okafor' });
assert.ok(ukLetter.includes('£520') || ukLetter.includes('£'), 'UK letter must quote sterling');
assert.ok(ukLetter.includes('SI 2019/278'), 'UK letter must cite UK261 instrument');
assert.ok(!ukLetter.includes('261/2004 / UK261'), 'stale generic citation must be gone');

// US domestic letter: Part 260 cited, Montreal NOT cited, § 254.4 cited
const domLetter = luggageLetter({ route: 'us_domestic', distanceKm: 900, delayHours: 13, flightHours: 5, arrivalDelayHours: 0, interimExpensesUsd: 140, damaged: false, delayed: true, airline: 'TestAir', pnr: 'X7KQ2L', flightNo: 'TA 101', bagTag: '1234 567 890', address: '1 Main St', passengerName: 'Ada Okafor' });
assert.ok(domLetter.includes('260.5'), 'domestic letter must cite 14 CFR § 260.5');
assert.ok(domLetter.includes('254.4'), 'domestic letter must cite § 254.4');
assert.ok(!domLetter.includes('Montreal Convention 1999 — Art'), 'domestic letter must not cite Montreal');

// CA route without established cause → no compensation figure may be demanded
const caNoCause = assessLuggage({ route: 'ca', distanceKm: 3000, delayHours: 2, flightHours: 5, arrivalDelayHours: 5, interimExpensesUsd: 0, damaged: false, delayed: true, airline: 'CanAir', pnr: 'C1' });
assert.equal(caNoCause.apprComp?.cad, null);
const caControl = assessLuggage({ route: 'ca', distanceKm: 3000, delayHours: 2, flightHours: 5, arrivalDelayHours: 5, interimExpensesUsd: 0, damaged: false, delayed: true, airline: 'CanAir', pnr: 'C2', apprCause: 'control' });
assert.equal(caControl.apprComp?.cad, 400);
const caOutside = assessLuggage({ route: 'ca', distanceKm: 3000, delayHours: 2, flightHours: 5, arrivalDelayHours: 10, interimExpensesUsd: 0, damaged: false, delayed: true, airline: 'CanAir', pnr: 'C3', apprCause: 'outside' });
assert.equal(caOutside.apprComp?.cad, null);

// Permutations
const n = namePermutations('Ada', 'Okafor', 'Bello');
assert.ok(n.length >= 10 && n.length <= 32, `name permutations: ${n.length}`);
assert.ok(n.includes('Ada Okafor'));
assert.ok(n.includes('Okafor, Ada'));
assert.ok(n.some(x => x.startsWith('A. Okafor')));
const ad = addressPermutations('14 Harbour View Road', 'Ibadan', '200285');
assert.ok(ad.length >= 4 && ad.some(x => x.includes('14 Harbour View Road')));

// Claim targets respect market gating
assert.ok(claimTargets(['US']).every(t => t.market === 'US'));
assert.equal(claimTargets(['US', 'UK', 'CA', 'AU']).length, 8);
assert.equal(claimTargets(['GL']).length, 0);

console.log('statutes engine: all assertions passed');
