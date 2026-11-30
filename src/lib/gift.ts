/* Petty — Premium gifting. Doctrine (2026-11-29): gifts are a verified claim path, never an honor unlock.
 * The ENTITLEMENT lives in profiles.plan_trial_until (server-side). The device only caches a mirror
 * (petty.gift.trial / petty.plan) so the UI can render; swapping phones or wiping the browser loses
 * NOTHING — sign in and both are re-read from the row. Local-only grants do not exist here.
 * One claim per link · minter-picked duration (1–180d) · self-gifts rejected server-side · minting requires verified Premium. */
import { safeGet, safeSet, safeRemove } from './safeStorage';
import { supabase, supabaseUrl, fetchServerTrial, fetchServerTier, isSupabaseConfigured, getCurrentUser } from './supabase';

const TRIAL_KEY = 'petty.gift.trial';
const MINTED_KEY = 'petty.gifts.v1';
const PENDING_KEY = 'petty.gift.pending'; /* set at capture; claim auto-retries when accounts come online */

/** Owner-approved gift durations (2026-11-29): 1 · 3 · 5 · 7 · 14 · 21 · 30 · 60 · 90 · 180 days. */
export const GIFT_DAYS = [1, 3, 5, 7, 14, 21, 30, 60, 90, 180] as const;
export type GiftDays = (typeof GIFT_DAYS)[number];
export const isGiftDays = (v: number): v is GiftDays => (GIFT_DAYS as readonly number[]).includes(v);
/** Gift tiers. premium is the only tier with client-visible semantics today; team/org are locked at mint until subscription-tier entitlement is server-tracked. */
export const GIFT_TIERS = ['premium', 'team', 'org'] as const;
export type GiftTier = (typeof GIFT_TIERS)[number];
export const isGiftTier = (v: unknown): v is GiftTier => typeof v === 'string' && (GIFT_TIERS as readonly string[]).includes(v);
const b64url = (bytes: Uint8Array): string =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');

export const mintGiftToken = (): string => {
  const bytes = new Uint8Array(18); /* 144 bits — unguessable, URL-safe */
  crypto.getRandomValues(bytes);
  return b64url(bytes);
};
export interface MintedGift { token: string; createdAt: string; days: GiftDays; tier: GiftTier }
export const recordMintedGift = (token: string, days: GiftDays, tier: GiftTier): void => {
  const list = listMintedGifts();
  list.unshift({ token, createdAt: new Date().toISOString(), days, tier });
  safeSet(MINTED_KEY, JSON.stringify(list.slice(0, 40)));
};
export const listMintedGifts = (): MintedGift[] => {
  const raw = safeGet(MINTED_KEY);
  if (!raw) return [];
  try {
    const v: unknown = JSON.parse(raw);
    if (!Array.isArray(v)) return [];
    const out: MintedGift[] = [];
    for (const item of v) {
      if (typeof item !== 'object' || item === null) continue;
      const t: unknown = Reflect.get(item, 'token'); const c: unknown = Reflect.get(item, 'createdAt'); const d: unknown = Reflect.get(item, 'days'); const g: unknown = Reflect.get(item, 'tier');
      if (typeof t === 'string' && /^[A-Za-z0-9_-]{20,64}$/.test(t) && typeof c === 'string') {
        out.push({ token: t, createdAt: c, days: typeof d === 'number' && isGiftDays(d) ? d : 7, tier: isGiftTier(g) ? g : 'premium' });
      }
    }
    return out;
  } catch { return []; }
};

/** Register a mint with the server when accounts are live — the binding row the claim reads.
 *  Returns true when the row exists (or accounts are off, in which case the gift stays dormant-but-kept). */
export const registerMint = async (token: string, days: GiftDays, tier: GiftTier): Promise<'registered' | 'skipped' | 'failed'> => {
  if (!isSupabaseConfigured()) return 'skipped';
  const sb = supabase();
  if (!sb) return 'skipped';
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return 'failed'; /* mint is kept locally, but this device must be signed in to bind */
  const { error } = await sb.from('gifts').insert({ token, created_by: user.id, days, tier });
  return error ? 'failed' : 'registered';
};
const ENTITLEMENT_KEY = 'petty.entitlement.tier';
export const cacheEntitlementTier = (tier: GiftTier | null): void => { if (tier === null) safeRemove(ENTITLEMENT_KEY); else safeSet(ENTITLEMENT_KEY, tier); };
/** Lowest tier the device can vouch for locally — 'premium' by default when paid. Server is the truth. */
export const entitledTier = (): GiftTier | null => { const t = safeGet(ENTITLEMENT_KEY); return t === 'premium' || t === 'team' || t === 'org' ? t : null; };
export const tierMintable = (held: GiftTier | null): GiftTier[] => (held === 'org' ? ['premium', 'team', 'org'] : held === 'team' ? ['premium', 'team'] : ['premium']);
export const cacheTrialUntil = (untilMs: number): void => {
  const rawTier = safeGet('petty.gift.tier');
  const tier = isGiftTier(rawTier) ? rawTier : 'premium';
  safeSet(TRIAL_KEY, JSON.stringify({ until: untilMs, tier }));
};
export const cachedTrialUntil = (): number | null => {
  const raw = safeGet(TRIAL_KEY);
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    const until: unknown = typeof v === 'object' && v !== null ? Reflect.get(v, 'until') : undefined;
    return typeof until === 'number' && Number.isFinite(until) ? until : null;
  } catch { return null; }
};
export const cachedTrialTier = (): GiftTier | null => {
  const raw = safeGet(TRIAL_KEY);
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    const t: unknown = typeof v === 'object' && v !== null ? Reflect.get(v, 'tier') : undefined;
    return isGiftTier(t) ? t : null;
  } catch { return null; }
};
export const clearCachedTrial = (): void => { safeRemove(TRIAL_KEY); };
export const pendingGiftToken = (): string | null => safeGet(PENDING_KEY);
export const stashPendingGift = (token: string): void => { safeSet(PENDING_KEY, token); };
export const clearPendingGift = (): void => { safeRemove(PENDING_KEY); };
export const giftLink = (origin: string, token: string): string => `${origin}/?gift=${encodeURIComponent(token)}`;

export type GiftClaimResult = 'claimed' | 'auth-required' | 'unavailable' | 'not-found' | 'already-claimed' | 'self-gift' | 'rejected';
/** Bind this account to a minted gift. Server is the judge; nothing unlocks without it. */
export const claimGift = async (token: string): Promise<{ status: GiftClaimResult; trialUntil?: number; days?: number; tier?: GiftTier; detail?: string }> => {
  if (!isSupabaseConfigured()) return { status: 'unavailable', detail: 'accounts-not-configured' };
  const sb = supabase();
  if (!sb) return { status: 'unavailable' };
  const { data: { session } } = await sb.auth.getSession();
  const jwt = session?.access_token;
  if (!jwt) return { status: 'auth-required' };
  try {
    const res = await fetch(`${supabaseUrl}/functions/v1/claim-gift`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });
    const raw: unknown = await res.json().catch(() => ({}));
    const body: Record<string, unknown> = typeof raw === 'object' && raw !== null ? Object.fromEntries(Object.entries(raw)) : {};
    const err = typeof body['error'] === 'string' ? body['error'] : undefined;
    if (res.ok && body['ok'] === true && typeof body['plan_trial_until'] === 'string') {
      const until = Date.parse(body['plan_trial_until']);
      const days = typeof body['days'] === 'number' ? body['days'] : undefined;
      const tier = isGiftTier(body['tier']) ? body['tier'] : undefined;
      if (typeof body['tier'] === 'string' && isGiftTier(body['tier'])) safeSet('petty.gift.tier', body['tier']);
      if (Number.isFinite(until)) cacheTrialUntil(until);
      clearPendingGift();
      return { status: 'claimed', ...(Number.isFinite(until) ? { trialUntil: until } : {}), ...(days !== undefined ? { days } : {}), ...(tier !== undefined ? { tier } : {}) };
    }
    if (res.status === 404) return { status: 'not-found', ...(err ? { detail: err } : {}) };
    if (res.status === 409) return { status: 'already-claimed', ...(err ? { detail: err } : {}) };
    if (res.status === 403) return { status: 'self-gift', ...(err ? { detail: err } : {}) };
    return { status: 'rejected', ...(err ? { detail: err } : { detail: `HTTP ${res.status}` }) };
  } catch (e) {
    return { status: 'unavailable', detail: e instanceof Error ? e.message : 'network' };
  }
};
/** Re-read entitlement from the server — call on mount and on sign-in. Wipes stale local mirrors. */
export const refreshEntitlementFromServer = async (): Promise<void> => {
  if (!isSupabaseConfigured()) return;
  const user = await getCurrentUser();
  if (!user) { clearCachedTrial(); cacheEntitlementTier(null); return; }
  const [until, tier] = await Promise.all([fetchServerTrial(), fetchServerTier()]);
  cacheEntitlementTier(tier);
  if (until !== null && until > Date.now()) cacheTrialUntil(until);
  else clearCachedTrial();
};
