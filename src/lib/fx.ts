/* Petty — USD-pegged FX reference (display only; never the charge).
 * Doctrine: all Petty prices are USD-anchored. What the bank settles is decided at checkout, never here.
 * This module exists so a naira-denominated visitor sees today's truth, not a stale poster price.
 * Source: open.er-api.com — free, keyless, CORS-open, updated daily (mid-market, NOT the NFEM fix).
 * Cache: 24h in safeStorage (petty.fx.v1). On ANY failure: caller renders the dated static
 * reference — never a fabricated or estimated live rate. */
import { safeGet, safeSet } from './safeStorage';

export interface FxSnapshot {
  base: 'USD';
  rates: Record<string, number>;
  fetchedAt: number; /* ms epoch */
}

const KEY = 'petty.fx.v1';
const TTL = 24 * 60 * 60 * 1000;

const isSnapshot = (v: unknown): v is FxSnapshot => {
  if (typeof v !== 'object' || v === null) return false;
  const o: Record<string, unknown> = Object.fromEntries(Object.entries(v));
  if (o['base'] !== 'USD' || typeof o['fetchedAt'] !== 'number' || typeof o['rates'] !== 'object' || o['rates'] === null) return false;
  const ratesObj: unknown = o['rates'];
  const ratesVals = typeof ratesObj === 'object' && ratesObj !== null ? Object.values(ratesObj) : [];
  for (const val of ratesVals) { if (typeof val !== 'number' || !Number.isFinite(val)) return false; }
  return true;
};

export const readCachedFx = (): FxSnapshot | null => {
  const raw = safeGet(KEY);
  if (!raw) return null;
  try { const j: unknown = JSON.parse(raw); return isSnapshot(j) ? j : null; } catch { return null; }
};

const fetchFresh = async (): Promise<FxSnapshot | null> => {
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const j: unknown = await res.json();
    if (typeof j !== 'object' || j === null) return null;
    const o: Record<string, unknown> = Object.fromEntries(Object.entries(j));
    if (o['result'] !== 'success' || typeof o['rates'] !== 'object' || o['rates'] === null) return null;
    const rates: Record<string, number> = {};
    const ratesIn: unknown = o['rates'];
    if (typeof ratesIn === 'object' && ratesIn !== null) {
      for (const [k, v] of Object.entries(ratesIn)) {
        if (typeof v === 'number' && Number.isFinite(v)) rates[k] = v;
      }
    }
    if (Object.keys(rates).length === 0) return null;
    return { base: 'USD', rates, fetchedAt: Date.now() };
  } catch { return null; }
};

/** Cached-then-live USD rate for `target`. Returns null when live data is unreachable and cache is empty. */
export const getUsdFx = async (target: string): Promise<{ rate: number; fetchedAt: number; cached: boolean } | null> => {
  const cached = readCachedFx();
  const now = Date.now();
  if (cached !== null && now - cached.fetchedAt < TTL && typeof cached.rates[target] === 'number') {
    return { rate: cached.rates[target], fetchedAt: cached.fetchedAt, cached: true };
  }
  const fresh = await fetchFresh();
  if (fresh !== null && typeof fresh.rates[target] === 'number') {
    safeSet(KEY, JSON.stringify(fresh));
    return { rate: fresh.rates[target], fetchedAt: fresh.fetchedAt, cached: false };
  }
  if (cached !== null && typeof cached.rates[target] === 'number') {
    return { rate: cached.rates[target], fetchedAt: cached.fetchedAt, cached: true }; /* honest fallback: labeled stale by caller via fetchedAt */
  }
  return null;
};

export const fxAsOf = (fetchedAt: number): string =>
  new Date(fetchedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
