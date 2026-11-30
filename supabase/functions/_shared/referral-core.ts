/* Petty — referral decision core. The single source of truth for the flat verified
 * referral rule, used by the claim-plan Edge Function (Deno) AND the repo test-suite (tsx).
 * Pure and deterministic — no I/O, no clock reads. Doctrine: flat $8.88 to the REFERRER's
 * Stripe balance, only if the referrer is a paying customer, never for own checkout,
 * never twice for the same paid account (unique index), ≤6 in a rolling 12 months. */
export const REFERRAL_CAP = 6;
export const REFERRAL_REWARD_USD = '8.88';
export const REFERRAL_WINDOW_DAYS = 365;

export type ReferralStatus =
  | 'unknown-code'
  | 'self'
  | 'referrer-not-paying'
  | 'cap-reached'
  | 'claimable';

export interface ReferralFacts {
  /** The referrer id encoded by the code — null when the code does not resolve. */
  referrerId: string | null;
  /** The buying (referred) account id. */
  referredId: string;
  /** Stripe customer id of the referrer — null when the referrer never had one (never verified paying). */
  referrerStripeCustomerId: string | null;
  /** Claims already rewarded for this referrer inside the rolling 12-month window. */
  rewardedRolling12mo: number;
}

export const decideReferral = (f: ReferralFacts): ReferralStatus => {
  if (f.referrerId === null) return 'unknown-code';
  if (f.referrerId === f.referredId) return 'self';
  if (f.referrerStripeCustomerId === null) return 'referrer-not-paying';
  if (f.rewardedRolling12mo >= REFERRAL_CAP) return 'cap-reached';
  return 'claimable';
};
