/* Self-learning rotation — local multi-armed bandit over Daily Brief lanes.
 * Watches YOUR taps, on this device only. No content, no identity, no network.
 * Engage with a lane and the rotation leans toward it tomorrow; ignore it and it fades.
 * Weights cap at 12 (never lock anyone into a lane); everything is erased by clearing site data.
 * Deterministic per day given the same weights — you can predict tomorrow's brief from today's taps. */
import { safeGet, safeSet } from './safeStorage';

const KEY = 'petty.bandit.v1';
const CAP = 12;
interface Bandit { weights: Record<string, number>; engaged: number }
const empty = (): Bandit => ({ weights: {}, engaged: 0 });

const asRecord = (v: unknown): Record<string, unknown> | null => {
  if (typeof v !== 'object' || v === null) return null;
  const out: Record<string, unknown> = {};
  for (const [k, val] of Object.entries(v)) out[k] = val;
  return out;
};

export const readBandit = (): Bandit => {
  const raw = safeGet(KEY);
  if (!raw) return empty();
  try {
    const o = asRecord(JSON.parse(raw));
    if (o === null) return empty();
    const w = asRecord(o['weights']) ?? {};
    const weights: Record<string, number> = {};
    for (const [k, v] of Object.entries(w)) { if (typeof v === 'number' && Number.isFinite(v)) weights[k] = Math.min(CAP, Math.max(0, v)); }
    return { weights, engaged: Number(o['engaged']) || 0 };
  } catch { return empty(); }
};

export const recordEngagement = (lane: string, amount = 1): void => {
  const b = readBandit();
  b.weights[lane] = Math.min(CAP, (b.weights[lane] ?? 0) + amount);
  b.engaged += 1;
  safeSet(KEY, JSON.stringify(b));
};

const mulberry32 = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Debrief lane → the brief lanes it signals interest in (soft credit). */
export const DEBRIEF_LANE_MAP: Record<'money' | 'health' | 'home' | 'other', string[]> = {
  money: ['WAGES', 'DEBT & CREDIT', 'RECORDS'],
  health: ['CONSUMER', 'POLICE & STOPS', 'EVIDENCE'],
  home: ['TENANTS', 'POWER & UTILITIES'],
  other: ['INSTITUTIONS', 'VOICE', 'PRESS & POWER'],
};

export const selectWeightedIndex = (d: Date, entries: readonly { day: string }[]): number => {
  const b = readBandit();
  const weights = entries.map(e => 1 + (b.weights[e.day] ?? 0));
  const total = weights.reduce((a, w) => a + w, 0);
  const days = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
  let r = mulberry32((days ^ 0x9e3779b9) >>> 0)() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i] ?? 0;
    if (r <= 0) return i;
  }
  return weights.length - 1;
};

export const tunedLabel = (): string | null => {
  const b = readBandit();
  return b.engaged > 0 ? `tuned to you ×${b.engaged} taps (on-device)` : null;
};
