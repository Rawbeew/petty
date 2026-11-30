/* Petty — verified referrals. Doctrine: flat, one-way, capped.
 * The FRIEND pays full price (no discount). The REFERRER (must be Premium with a Stripe
 * customer on file) gets $8.88 of credit to their Stripe customer balance per paid friend,
 * capped at 6 per rolling 12 months — enforced server-side in claim-plan, never trusted from here.
 * Success leaves a local receipt only; it is NOT entitlement. Law stays free either way. */
import { supabase, isSupabaseConfigured, getCurrentUser } from './supabase';
import { safeGet, safeSet, safeRemove } from './safeStorage';

const PENDING_KEY = 'petty.ref.pending';
export const pendingReferral = (): string | null => safeGet(PENDING_KEY);
export const stashReferral = (code: string): void => { safeSet(PENDING_KEY, code); };
export const clearPendingReferral = (): void => { safeRemove(PENDING_KEY); };
export const referralLink = (origin: string, code: string): string => `${origin}/?ref=${encodeURIComponent(code)}`;
const REF_RE = /^[A-Za-z0-9_-]{12,48}$/;
export const isValidReferral = (v: unknown): v is string => typeof v === 'string' && REF_RE.test(v);

/** The referrer's standing code — one per account, minted on demand. */
export const myReferralCode = async (): Promise<string | null> => {
  if (!isSupabaseConfigured()) return null;
  const sb = supabase();
  if (!sb) return null;
  const user = await getCurrentUser();
  if (!user) return null;
  const { data, error } = await sb.from('referral_codes').select('code').eq('referrer', user.id).maybeSingle();
  if (error) return null;
  if (typeof data === 'object' && data !== null) {
    const got: unknown = Reflect.get(data, 'code');
    if (typeof got === 'string') return got;
  }
  const code = Array.from(crypto.getRandomValues(new Uint8Array(18))).map(b => b.toString(36)).join('').replace(/[^A-Za-z0-9_-]/g, 'p').slice(0, 24);
  const { error: insErr } = await sb.from('referral_codes').insert({ code, referrer: user.id });
  return insErr ? null : code;
};

/** How many paid friends have credited this account (read-own via RLS). */
export const myReferralClaims = async (): Promise<{ total: number; rewarded: number } | null> => {
  if (!isSupabaseConfigured()) return null;
  const sb = supabase();
  if (!sb) return null;
  const user = await getCurrentUser();
  if (!user) return null;
  const { data, error } = await sb.from('referral_claims').select('rewarded').eq('referrer', user.id);
  if (error || !Array.isArray(data)) return null;
  let rewarded = 0;
  const rows: unknown[] = data;
  for (const r of rows) {
    const rw: unknown = typeof r === 'object' && r !== null ? Reflect.get(r, 'rewarded') : undefined;
    if (rw === true) rewarded += 1;
  }
  return { total: data.length, rewarded };
};
