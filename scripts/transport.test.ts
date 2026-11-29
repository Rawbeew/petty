import assert from 'node:assert/strict';
import {
  euRailComp, euCoachComp, euFerryComp, euFerryBand, ukDelayRepay, gapCard, transportRouting, transportDemandLetter, TRANSPORT_VERIFIED_AT,
} from '../src/transport';

// ---- EU rail — Reg. (EU) 2021/782, Art. 19(1): 25% @60–119 · 50% @≥120 ----
assert.equal(euRailComp({ delayMinutes: 59, ticketPrice: 100 }).pct, 0);
assert.equal(euRailComp({ delayMinutes: 60, ticketPrice: 100 }).amount, 25);
assert.equal(euRailComp({ delayMinutes: 119, ticketPrice: 100 }).pct, 25);
assert.equal(euRailComp({ delayMinutes: 120, ticketPrice: 100 }).amount, 50);
assert.equal(euRailComp({ delayMinutes: 240, ticketPrice: 100 }).pct, 50);
// Return leg: half the ticket price when no leg price indicated (Art. 19(3))
assert.equal(euRailComp({ delayMinutes: 120, ticketPrice: 100, returnLeg: true }).amount, 25);
// €4 de minimis — threshold may not exceed EUR 4 (Art. 19(8))
assert.equal(euRailComp({ delayMinutes: 60, ticketPrice: 8 }).belowMinimum, true); // €2.00 < €4
assert.equal(euRailComp({ delayMinutes: 60, ticketPrice: 8 }).payable, false);
assert.equal(euRailComp({ delayMinutes: 60, ticketPrice: 20 }).payable, true);     // €5.00 ≥ €4
// Note must name the money-at-request right and the 19(9)/19(10) bars
assert.ok(euRailComp({ delayMinutes: 90, ticketPrice: 100 }).note.includes('MONEY'));
assert.ok(euRailComp({ delayMinutes: 90, ticketPrice: 100 }).note.includes('19(10)'));

// ---- EU bus & coach — Reg. 181/2011, scope Art. 2(1) (≥250 km), top-up Art. 19(2) ----
assert.equal(euCoachComp({ distanceKm: 249, departureDelayMinutes: 180, overbooked: false, choiceOffered: false, ticketPrice: 40, departurePoint: 'terminal' }).inScope, false);
assert.equal(euCoachComp({ distanceKm: 300, departureDelayMinutes: 120, overbooked: false, choiceOffered: false, ticketPrice: 40, departurePoint: 'terminal' }).payable, false); // >120 required
assert.equal(euCoachComp({ distanceKm: 300, departureDelayMinutes: 121, overbooked: false, choiceOffered: false, ticketPrice: 40, departurePoint: 'terminal' }).amount, 20);
assert.equal(euCoachComp({ distanceKm: 300, departureDelayMinutes: 180, overbooked: false, choiceOffered: true, ticketPrice: 40, departurePoint: 'terminal' }).payable, false);  // choice offered → no top-up
assert.equal(euCoachComp({ distanceKm: 300, departureDelayMinutes: 0, overbooked: true, choiceOffered: false, ticketPrice: 40, departurePoint: 'terminal' }).amount, 20);       // overbooking triggers too
const stop = euCoachComp({ distanceKm: 300, departureDelayMinutes: 180, overbooked: false, choiceOffered: false, ticketPrice: 40, departurePoint: 'stop' });
assert.ok(stop.note.includes('bus stop'), 'stop case must flag the unsettled 50% question');

// ---- EU ferry — Reg. 1177/2010, Art. 19(1) bands + 50% at double; return leg half ----
assert.deepEqual(euFerryBand(4), { t1: 60, t2: 120 });
assert.deepEqual(euFerryBand(8), { t1: 120, t2: 240 });
assert.deepEqual(euFerryBand(24), { t1: 180, t2: 360 });
assert.deepEqual(euFerryBand(26), { t1: 360, t2: 720 });
assert.equal(euFerryComp({ scheduledJourneyHours: 3, arrivalDelayMinutes: 59, ticketPrice: 100 }).pct, 0);
assert.equal(euFerryComp({ scheduledJourneyHours: 3, arrivalDelayMinutes: 60, ticketPrice: 100 }).pct, 25);
assert.equal(euFerryComp({ scheduledJourneyHours: 3, arrivalDelayMinutes: 120, ticketPrice: 100 }).pct, 50);
assert.equal(euFerryComp({ scheduledJourneyHours: 24, arrivalDelayMinutes: 360, ticketPrice: 100 }).pct, 50);
assert.equal(euFerryComp({ scheduledJourneyHours: 26, arrivalDelayMinutes: 360, ticketPrice: 100 }).pct, 25);
assert.equal(euFerryComp({ scheduledJourneyHours: 8, arrivalDelayMinutes: 300, ticketPrice: 100 }).pct, 50);
assert.equal(euFerryComp({ scheduledJourneyHours: 3, arrivalDelayMinutes: 60, ticketPrice: 100, returnJourney: true }).amount, 12.5);
assert.equal(euFerryComp({ scheduledJourneyHours: 3, arrivalDelayMinutes: 60, ticketPrice: 16 }).belowMinimum, true); // €4 < €6 (Art. 19(6))

// ---- UK rail — Delay Repay is the NRCoT scheme, NOT a statute ----
assert.equal(ukDelayRepay({ delayMinutes: 14, singleFare: 40 }).pct, 0);
assert.equal(ukDelayRepay({ delayMinutes: 15, singleFare: 40 }).pct, 25);
assert.equal(ukDelayRepay({ delayMinutes: 15, singleFare: 40, delayRepay15: false }).pct, 0);
assert.equal(ukDelayRepay({ delayMinutes: 30, singleFare: 40 }).pct, 50);
assert.equal(ukDelayRepay({ delayMinutes: 60, singleFare: 40 }).pct, 100);
const dr120 = ukDelayRepay({ delayMinutes: 125, singleFare: 40, returnFare: 80 });
assert.equal(dr120.basis, 'return fare');
assert.equal(dr120.amount, 80);
assert.equal(ukDelayRepay({ delayMinutes: 125, singleFare: 40 }).amount, 40);
assert.equal(ukDelayRepay({ delayMinutes: 30, singleFare: 40 }).scheme, true);
assert.ok(ukDelayRepay({ delayMinutes: 30, singleFare: 40 }).note.toLowerCase().includes('not a statute'));

// ---- Gap cards — no fixed US/CA payout; AU = ACL claim for actual loss ----
assert.equal(gapCard('us').fixedComp, null);
assert.equal(gapCard('ca').fixedComp, null);
assert.equal(gapCard('au').fixedComp, null);
assert.ok(gapCard('au').grounds.join(' ').includes('267(4)'));
assert.ok(gapCard('us').grounds.join(' ').includes('AVIATION'));
assert.ok(!gapCard('us').grounds.join(' ').includes('2021/782'));
assert.ok(gapCard('ca').headline.includes('aviation-only'));

// ---- Routing — every mode names the first step and who enforces ----
for (const m of ['eu_rail', 'eu_coach', 'eu_ferry', 'uk_rail', 'us', 'ca', 'au'] as const) {
  const r = transportRouting(m);
  assert.ok(r.first.length > 20, `first empty for ${m}`);
  assert.ok(r.then.length > 20, `then empty for ${m}`);
  assert.ok(r.portal.length > 10, `portal empty for ${m}`);
}
assert.ok(transportRouting('eu_rail').first.includes('28'));
assert.ok(transportRouting('eu_rail').then.includes('33'));
assert.ok(transportRouting('eu_coach').first.includes('3 months'));
assert.ok(transportRouting('eu_coach').then.includes('28'));
assert.ok(transportRouting('eu_ferry').first.includes('2 months'));
assert.ok(transportRouting('uk_rail').then.includes('Rail Ombudsman'));

// ---- Letters — citations correct per mode, scheme labelled, no stale EU text in UK/AU/US ----
const base = { carrier: 'TestCarrier', route: 'A → B', ticketRef: 'T', delayMinutes: 130, whatHappened: 'delayed', passengerName: 'Ada', address: '1 Main St' };
const rail = transportDemandLetter({ ...base, mode: 'eu_rail', ticketPrice: 100 });
assert.ok(rail.includes('2021/782'));
assert.ok(rail.includes('Art. 19(1)'));
assert.ok(rail.includes('50%'));
assert.ok(!rail.includes('Article 17'));
assert.ok(rail.includes('Art. 28(2)'));
const coach = transportDemandLetter({ ...base, mode: 'eu_coach', ticketPrice: 40, distanceKm: 300, departurePoint: 'terminal', choiceOffered: false, delayMinutes: 150 });
assert.ok(coach.includes('181/2011'));
assert.ok(coach.includes('Art. 19(2)'));
assert.ok(coach.includes('€20.00'));
assert.ok(!coach.includes('Art. 17'));
const ferry = transportDemandLetter({ ...base, mode: 'eu_ferry', ticketPrice: 100, scheduledJourneyHours: 3, delayMinutes: 120 });
assert.ok(ferry.includes('1177/2010'));
assert.ok(ferry.includes('Art. 19(1)'));
assert.ok(ferry.includes('50%'));
const uk = transportDemandLetter({ ...base, mode: 'uk_rail', ticketPrice: 40, delayMinutes: 125, returnJourney: true, delayRepay15: true });
assert.ok(uk.includes('Delay Repay'));
assert.ok(uk.includes('National Rail Conditions of Travel'));
assert.ok(!uk.includes('2021/782'));
const au = transportDemandLetter({ ...base, mode: 'au', ticketPrice: 90, delayMinutes: 200, claimAmount: 130 });
assert.ok(au.includes('267(4)'));
assert.ok(au.includes('A$130.00'));
assert.ok(!au.includes('Art. 19'));
const us = transportDemandLetter({ ...base, mode: 'us', ticketPrice: 55, delayMinutes: 300, claimAmount: 75 });
assert.ok(us.includes('US$75.00'));
assert.ok(!us.includes('2021/782'));
const ca = transportDemandLetter({ ...base, mode: 'ca', ticketPrice: 55, delayMinutes: 300, claimAmount: 60 });
assert.ok(ca.includes('C$60.00'));
assert.ok(ca.includes('aviation-only'));
assert.equal(TRANSPORT_VERIFIED_AT, '2026-11-29');
assert.ok(rail.includes('2026-11-29'));

console.log('transport engines: all assertions passed');
