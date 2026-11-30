/* Petty — entitlement refresh. The SERVER is the truth for plan state; this re-reads it
 * on mount and on sign-in and clears stale local mirrors. Gifting and referrals were retired
 * by owner decision (2026-12-01) — no gift/referral lanes exist anywhere in this build. */
import { safeGet, safeSet, safeRemove } from './safeStorage';
import { getCurrentUser, fetchServerTrial, fetchServerTier } from './supabase';

const ENTITLEMENT_KEY = 'petty.entitlement.tier';
const TRIAL_KEY = 'petty.gift.trial'; /* legacy key — server trial mirror, render-time only */

export const cacheEntitlementTier = (tier: 'premium' | 'team' | 'org' | null): void => {
  if (tier === null) safeRemove(ENTITLEMENT_KEY); else safeSet(ENTITLEMENT_KEY, tier);
};
export const cacheTrialUntil = (untilMs: number): void => {
  const rawTier = safeGet('petty.gift.tier');
  const tier = rawTier === 'premium' || rawTier === 'team' || rawTier === 'org' ? rawTier : 'premium';
  safeSet(TRIAL_KEY, JSON.stringify({ until: untilMs, tier }));
};
export const clearCachedTrial = (): void => { safeRemove(TRIAL_KEY); };

export const refreshEntitlementFromServer = async (): Promise<void> => {
  const user = await getCurrentUser();
  if (!user) { clearCachedTrial(); cacheEntitlementTier(null); return; }
  const [until, tier] = await Promise.all([fetchServerTrial(), fetchServerTier()]);
  cacheEntitlementTier(tier);
  if (until !== null && until > Date.now()) cacheTrialUntil(until);
  else clearCachedTrial();
};
