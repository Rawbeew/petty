/* Matter tracker gate — lifecycle, tally honesty, payload round-trip (the E2EE sync contract). */
import assert from 'node:assert/strict';
import {
  createMatter, listMatters, getMatter, updateMatter, markFiled, markResolved, removeMatter,
  parseRecoveryAmount, tallyRecoveries, toSyncPayload, fromSyncPayload, matterRoutingDate, type MatterInput,
} from '../src/lib/matters';
import { encryptJson, decryptJson, deriveVaultKey, newSaltHex, isEnvelope } from '../src/lib/e2ee';

// jsdom-free shim: matters persist via safeStorage — emulate localStorage for the CLI gate
const store = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    get length() { return store.size; },
    clear: () => { store.clear(); },
    getItem: (k: string) => store.get(k) ?? null,
    key: () => null,
    removeItem: (k: string) => { store.delete(k); },
    setItem: (k: string, v: string) => { store.set(k, v); },
  },
});

const base: MatterInput = { market: 'NG', division: 'Oyo', issueId: 'ng-energy-bill', issueLabel: 'Electricity bill too high / estimated', business: 'Recalibrate Energy', date: '2026-11-20', what: 'Estimated bill after prepaid meter', amount: '₦48,500' };

const m = createMatter(base);
assert.equal(m.status, 'open');
const first = m.events[0];
assert.ok(first);
assert.match(first.label, /opened/i);

updateMatter(m.id, { referenceNo: 'REF-123' }, 'Reference recorded');
const m2 = markFiled(m.id, 'REF-123', '2026-12-25');
assert.equal(m2?.status, 'filed');
assert.equal(getMatter(m.id)?.filedAt?.length, 10);

const r = markResolved(m.id, '₦150,000', 'NERC ordered rebill + refund');
assert.equal(r?.status, 'resolved');
assert.equal(parseRecoveryAmount('₦150,000')?.amount, 150000);
assert.equal(parseRecoveryAmount('₦150,000')?.currency, 'NGN');
assert.equal(parseRecoveryAmount('$1,200.50')?.amount, 1200.5);
assert.equal(parseRecoveryAmount('1.5m'), null, 'unknown trailing text must not parse — silence, not a guess');
assert.equal(parseRecoveryAmount('150000')?.currency, '—'); /* bare number kept, unlabelled */
const t = tallyRecoveries(listMatters());
assert.equal(t.resolved, 1);
assert.equal(t.slices.find(s => s.currency === 'NGN')?.amount, 150000);
const got = getMatter(m.id);
assert.ok(got);
assert.equal(matterRoutingDate(got), '2026-12-25');
assert.ok(removeMatter(m.id));
assert.equal(listMatters().length, 0);

// Payload round-trip through real E2EE (proves the sync wire is lossless for same vault key)
const src = createMatter(base);
const p = toSyncPayload(src);
const key = await deriveVaultKey('test-passphrase-123', newSaltHex());
const wire = await encryptJson(key, p);
assert.ok(isEnvelope(wire));
const back = fromSyncPayload(src.id, await decryptJson(key, wire));
assert.ok(back);
assert.equal(back.issueId, base.issueId);
assert.equal(back.market, 'NG');
assert.equal(back.status, 'open');
assert.equal(back.events.length, 1);
assert.ok(back);
assert.equal(matterRoutingDate(back), src.createdAt.slice(0, 10));
removeMatter(src.id);

console.log('matters gate ok — lifecycle, tally + E2EE payload round-trip enforced');
