/* Petty — optional account backend. EVERYTHING here is dormant until the env vars
 * exist (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). No accounts are created, no
 * network calls fire, no sign-in UI renders. Law is never behind this door. */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const envStr = (key: string): string => {
  const v: unknown = import.meta.env[key];
  return typeof v === 'string' ? v : '';
};
const url = envStr('VITE_SUPABASE_URL');
/** Resolved project URL — exported so claim helpers can hit functions without re-reading env inline. */
export const supabaseUrl = url;
const anon = envStr('VITE_SUPABASE_ANON_KEY');

export const isSupabaseConfigured = (): boolean =>
  url.startsWith('https://') && url.includes('.supabase.co') && anon.length > 20;

let cached: SupabaseClient | null = null;
export const supabase = (): SupabaseClient | null => {
  if (!isSupabaseConfigured()) return null;
  cached ??= createClient(url, anon, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'petty.auth' },
  });
  return cached;
};

export interface AuthUser { id: string; email: string; }

export const getCurrentUser = async (): Promise<AuthUser | null> => {
  const sb = supabase();
  if (!sb) return null;
  const { data: { user } } = await sb.auth.getUser();
  return user?.email ? { id: user.id, email: user.email } : null;
};

/** Magic link. `redirectTo` defaults to the current origin root (must be allow-listed in Supabase URL Config). */
export const sendMagicLink = async (email: string): Promise<{ ok: boolean; error?: string }> => {
  const sb = supabase();
  if (!sb) return { ok: false, error: 'Accounts are not configured in this build.' };
  const { error } = await sb.auth.signInWithOtp({
    email: email.trim().toLowerCase(),
    options: { emailRedirectTo: window.location.origin + '/', shouldCreateUser: true },
  });
  return error ? { ok: false, error: error.message } : { ok: true };
};

export const signOut = async (): Promise<void> => { await supabase()?.auth.signOut(); };

/** Gift trial end (ms epoch) from the server — RLS lets the owner read their own row only.
 *  The DEVICE NEVER OWNS THIS. The cache is a mirror for rendering; the row is the truth. */
export const fetchServerTrial = async (): Promise<number | null> => {
  const sb = supabase();
  if (!sb) return null;
  const { data, error } = await sb.from('profiles').select('plan_trial_until').maybeSingle();
  if (error || typeof data !== 'object' || data === null) return null;
  const raw: unknown = Reflect.get(data, 'plan_trial_until');
  if (typeof raw !== 'string') return null;
  const t = Date.parse(raw);
  return Number.isFinite(t) ? t : null;
};

/** Plan read from the server — RLS lets the owner read their own row only. */
export type EntitlementTier = 'premium' | 'team' | 'org' | null;
/** Paid tier of the owning profile — RLS own-row. null when accounts are off/unreadable. */
export const fetchServerTier = async (): Promise<EntitlementTier> => {
  const sb = supabase();
  if (!sb) return null;
  const { data, error } = await sb.from('profiles').select('plan_tier').maybeSingle();
  if (error || typeof data !== 'object' || data === null) return null;
  const t: unknown = Reflect.get(data, 'plan_tier');
  return t === 'premium' || t === 'team' || t === 'org' ? t : null;
};

export const fetchServerPlan = async (): Promise<'free' | 'household' | null> => {
  const sb = supabase();
  if (!sb) return null;
  const { data, error } = await sb.from('profiles').select('plan').maybeSingle();
  if (error || typeof data !== 'object' || data === null) return null;
  const plan: unknown = Reflect.get(data, 'plan');
  return plan === 'household' ? 'household' : 'free';
};

export type ClaimResult = 'verified' | 'auth-required' | 'unavailable' | 'rejected';

/** Bind a paid Stripe Checkout session to this account (called when ?billing=household&session_id=… lands). */
export const claimHouseholdPlan = async (sessionId: string, ref?: string): Promise<{ status: ClaimResult; detail?: string; referral?: string }> => {
  const sb = supabase();
  if (!sb) return { status: 'unavailable' };
  const { data: { session } } = await sb.auth.getSession();
  const token = session?.access_token;
  if (!token) return { status: 'auth-required' };
  try {
    const res = await fetch(`${url}/functions/v1/claim-plan`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId, ...(typeof ref === 'string' && ref !== '' ? { ref } : {}) }),
    });
    const raw: unknown = await res.json().catch(() => ({}));
    const body = typeof raw === 'object' && raw !== null ? raw : {};
    const ok = 'ok' in body && body.ok === true;
    const err = 'error' in body && typeof body.error === 'string' ? body.error : undefined;
    const refRaw: unknown = 'referral' in body && typeof body.referral === 'object' && body.referral !== null ? Reflect.get(body.referral, 'status') : undefined;
    const referral = typeof refRaw === 'string' ? refRaw : undefined;
    if (res.ok && ok) return { status: 'verified', ...(referral !== undefined ? { referral } : {}) };
    return { status: 'rejected', detail: err ?? `HTTP ${res.status}` };
  } catch (e) {
    return { status: 'unavailable', detail: e instanceof Error ? e.message : 'network' };
  }
};

export const onAuthChange = (cb: () => void): (() => void) => {
  const sb = supabase();
  if (!sb) return () => undefined;
  const { data: { subscription } } = sb.auth.onAuthStateChange(cb);
  return () => { subscription.unsubscribe(); };
};
