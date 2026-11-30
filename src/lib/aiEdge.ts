/* Optional edge coach lane — DEFAULT OFF, verified-only like every paid/gated surface here.
 * Renders ONLY when built with VITE_COACH_EDGE=1 AND the Worker in workers/coach is deployed.
 * Sends ONLY the structured engine fields (mode/delay/band/amount/distance) — never free text,
 * never identifiers, never the case file. Any failure → null → the Tier 0 coach stands alone. */
import type { CoachFacts } from './coach';

export const edgeCoachEnabled = (): boolean => {
  try {
    const v: unknown = import.meta.env['VITE_COACH_EDGE'];
    return v === '1';
  } catch { return false; }
};

export interface EdgeRetell { text: string; source: 'edge' | 'cache' }

export const edgeRetell = async (facts: CoachFacts): Promise<EdgeRetell | null> => {
  if (!edgeCoachEnabled()) return null;
  const ctrl = new AbortController();
  const t = setTimeout(() => { ctrl.abort(); }, 8000);
  try {
    const res = await fetch('/api/coach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: { mode: facts.mode, delayMinutes: facts.delayMinutes, pct: facts.pct ?? 0, amount: facts.amount ?? 0, distanceKm: facts.distanceKm ?? 0 } }),
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    const body: unknown = await res.json().catch(() => null);
    if (typeof body !== 'object' || body === null) return null;
    if (Reflect.get(body, 'fallback') === true) return null;
    const text: unknown = Reflect.get(body, 'text');
    const source: unknown = Reflect.get(body, 'source');
    if (typeof text !== 'string' || text.trim() === '') return null;
    return { text, source: source === 'cache' ? 'cache' : 'edge' };
  } catch { return null; } finally { clearTimeout(t); }
};
