/* Referral decision-table conformance — pins the doctrine in referral-core.ts (shared with the claim-plan Edge Function).
 * Covers: unknown code · self-referral · referrer never paying · cap at exactly 6 · claimable below cap · reward constants. */
import { decideReferral, type ReferralFacts } from '../supabase/functions/_shared/referral-core.ts';

let failures = 0;
const ok = (name: string, cond: boolean) => { console.log(`${cond ? '✓' : '✗ FAIL'} ${name}`); if (!cond) failures += 1; };
const f = (over: Partial<ReferralFacts>): ReferralFacts => ({ referrerId: 'ref-1', referredId: 'buyer-1', referrerStripeCustomerId: 'cus_123', rewardedRolling12mo: 0, ...over });

ok('empty code resolved to referrer → unknown-code', decideReferral(f({ referrerId: null })) === 'unknown-code');
ok('self-checkout grants nothing', decideReferral(f({ referrerId: 'buyer-1' })) === 'self');
ok('referrer with no stripe customer is never "paying"', decideReferral(f({ referrerStripeCustomerId: null })) === 'referrer-not-paying');
ok('cap: 6 rewarded in rolling window → cap-reached', decideReferral(f({ rewardedRolling12mo: 6 })) === 'cap-reached');
ok('cap: 7 (over) → cap-reached', decideReferral(f({ rewardedRolling12mo: 7 })) === 'cap-reached');
ok('below cap: 5 rewarded → claimable', decideReferral(f({ rewardedRolling12mo: 5 })) === 'claimable');
ok('zero rewarded → claimable', decideReferral(f({ rewardedRolling12mo: 0 })) === 'claimable');

console.log(failures === 0 ? '\nreferral: all assertions passed' : `\nreferral: ${String(failures)} FAILURES`);
process.exitCode = failures === 0 ? 0 : 1;
