/* Petty — OPT-IN, content-free telemetry. Default OFF. This file is the entire surface.
 * WHAT IT COUNTS (and only this): daily bucket counters for a fixed whitelist of event names,
 * e.g. "clockwatch_add ×3" on 2026-11-30. Day granularity. No rows per user, no identity.
 * WHAT IT NEVER COLLECTS: titles, letter bodies, photos, amounts, emails, URLs, search terms,
 * keystrokes, location, device fingerprints, clock values — nothing with meaning.
 * NOTHING LEAVES THIS DEVICE unless ALL hold: (1) you flip the toggle in Vault → Telemetry,
 * (2) this build has Supabase env vars, (3) migration supabase/migrations/0004_telemetry_counters.sql
 * is deployed to that project. Until then counters sit on this device and we say so in the UI.
 * Either way, "no telemetry by default" remains the shipping posture; this is the deliberate,
 * inspectable exception the owner asked for — improvement loops need a signal, ours is counts. */
import { safeGet, safeSet } from './safeStorage';
import { isSupabaseConfigured, supabase } from './supabase';

export const TELEMETRY_EVENTS = [
  'app_open', 'view_radar', 'view_guard', 'view_recover', 'view_vault',
  'clockwatch_add', 'letter_downloaded', 'claim_pack_downloaded', 'matter_started',
] as const;
export type TelemetryEvent = (typeof TELEMETRY_EVENTS)[number];

const OPTIN_KEY = 'petty.telemetry.optin';
const STORE_KEY = 'petty.telemetry.counters.v2';
const LAST_SENT_KEY = 'petty.telemetry.lastSent';

export const isTelemetryEnabled = (): boolean => safeGet(OPTIN_KEY) === '1';
export const setTelemetryEnabled = (on: boolean): void => { safeSet(OPTIN_KEY, on ? '1' : '0'); };

const asRecord = (v: unknown): Record<string, unknown> | null => {
  if (typeof v !== 'object' || v === null) return null;
  const out: Record<string, unknown> = {};
  for (const [k, val] of Object.entries(v)) out[k] = val;
  return out;
};

export interface TelemetrySnapshot { day: string; counters: Record<string, number> }
const todayBucket = (): { day: string } => ({ day: new Date().toISOString().slice(0, 10) });

export const readCounters = (): TelemetrySnapshot => {
  const { day } = todayBucket();
  const raw = safeGet(STORE_KEY);
  if (!raw) return { day, counters: {} };
  try {
    const o = asRecord(JSON.parse(raw));
    if (o === null) return { day, counters: {} };
    const rawDay = o['day'];
    const dayField = typeof rawDay === 'string' ? rawDay : day;
    const counters: Record<string, number> = {};
    const rawCounters = asRecord(o['counters']);
    if (rawCounters !== null) {
      for (const [k, v] of Object.entries(rawCounters)) {
        if (typeof v === 'number' && Number.isFinite(v)) counters[k] = v;
      }
    }
    /* day rollover: yesterday's bucket may be flushed later; keep as-is until flush. */
    return { day: dayField, counters };
  } catch { return { day, counters: {} }; }
};

export const track = (event: TelemetryEvent): void => {
  const store = readCounters();
  store.counters[event] = (store.counters[event] ?? 0) + 1;
  safeSet(STORE_KEY, JSON.stringify(store));
};

/** Best-effort flush. Never throws; never blocks UI. Resets the local bucket only when every
 * counter landed (partial failure keeps counts locally — counters may double-count slightly,
 * which is fine for directional signal and is called out in the UI). */
export const flushTelemetry = async (): Promise<'sent' | 'local' | 'off' | 'error'> => {
  if (!isTelemetryEnabled()) return 'off';
  const snap = readCounters();
  const entries = Object.entries(snap.counters).filter(([, n]) => n > 0);
  if (entries.length === 0) return 'local';
  if (!isSupabaseConfigured()) return 'local';
  try {
    const sb = supabase();
    if (!sb) return 'local';
    for (const [event, amount] of entries) {
      const { error } = await sb.rpc('bump_telemetry', { p_day: snap.day, p_event: event, p_amount: amount });
      if (error) return 'error';
    }
    safeSet(STORE_KEY, JSON.stringify({ day: snap.day, counters: {} }));
    safeSet(LAST_SENT_KEY, snap.day);
    return 'sent';
  } catch { return 'error'; }
};

export const telemetryStatus = () => ({
  enabled: isTelemetryEnabled(),
  sinkConfigured: isSupabaseConfigured(),
  lastSent: safeGet(LAST_SENT_KEY),
  pending: readCounters(),
});
