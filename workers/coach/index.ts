/* Petty — edge coach: the ONLY opt-in generative lane.
 * $0 tier: Cloudflare Workers AI free allocation (verify current limits at deploy).
 * Firecrawl/edge pattern: stateless, ephemeral, isolated per request (V8 isolate — the edge's
 * answer to a microVM), nothing persisted except a content-addressed cache of GENERIC
 * explanations in KV. No user free-text ever arrives here (structured engine fields only).
 * Every failure degrades to Tier 0 ({ fallback: true }) — the desk never breaks.
 * Deploy: npx wrangler deploy -c wrangler.toml  (owner's Cloudflare account — never the agent's.) */

export interface Env {
  AI: { run: (model: string, input: unknown) => Promise<unknown> };
  CACHE: { get: (k: string) => Promise<string | null>; put: (k: string, v: string, o?: { expirationTtl?: number }) => Promise<void> };
}

const MAX_OUT = 90; /* words-ish; kept short by contract */
const MODEL = '@cf/meta/llama-3.2-3b-instruct'; /* free allocation; swap at deploy if renamed — verify in the Workers AI catalogue */

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const asStr = (v: unknown, max = 32): string => (typeof v === 'string' ? v.slice(0, max) : '');
const asNum = (v: unknown): number => { const n = typeof v === 'number' ? v : Number(v); return Number.isFinite(n) ? Math.min(Math.max(n, 0), 100000) : 0; };

const CASES: Record<string, string> = {
  eu_rail: 'EU rail compensation — Regulation (EU) 2021/782, Art. 19(1): 25% for 60–119 min late at the FINAL destination, 50% at 120+ min; money at the passenger request within one month (Art. 19(7)); operator minimum threshold ≤ €4 (Art. 19(8)).',
  eu_coach: 'EU coach compensation — Regulation (EU) No 181/2011: regular services ≥ 250 km; cancellation or departure delayed > 120 minutes entitles continuation/re-routing or reimbursement; if the carrier fails to offer the choice, +50% of the ticket price on top, paid within 1 month (Art. 19(2)).',
  eu_ferry: 'EU ferry compensation — Regulation (EU) No 1177/2010, Art. 19(1): 25% of ticket for a final-port delay threshold set by journey length (1h/2h/3h/6h); double the threshold ⇒ 50%; money at request (Art. 19(5)).',
  uk_rail: 'UK rail — Delay Repay is a National Rail Conditions of Travel SCHEME (not statute). Typical bands: 15–29 min 25% (DR15); 30–59 min 50%; 60–119 min 100% single fare; 120+ min 100% return fare. Operator tables vary.',
  us: 'United States — no federal statute fixes rail/bus delay compensation; claim actual reasonably-foreseeable loss under contract / state UDAP / small claims.',
  ca: 'Canada — no statutory rail/bus compensation table (APPR is aviation-only); carrier customer relations → CTA → provincial consumer protection → small claims.',
  au: 'Australia — Australian Consumer Law ss. 60, 61, 62 guarantee services with due care and skill, fit for disclosed purpose, within reasonable time; s. 267(4) damages for reasonably foreseeable loss. No fixed table.',
};

const hash = (s: string): string => { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h.toString(36); };

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const json = (body: unknown, status = 200): Response => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    if (req.method !== 'POST') return json({ fallback: true, text: null }, 405);
    try {
      const ip = req.headers.get('cf-connecting-ip') ?? 'local';
      const ipKey = `ip:${ip}:${new Date().toISOString().slice(0, 10)}`;
      const n = Number((await env.CACHE.get(ipKey)) ?? '0');
      if (n >= 30) return json({ fallback: true, text: null, reason: 'daily cap reached — the desk works without this lane' });
      const body: unknown = await req.json().catch(() => null);
      if (!isObj(body) || !isObj(body['fields'])) return json({ fallback: true, text: null }, 400);
      const f = body['fields'];
      const mode = asStr(f['mode'], 16);
      const law = CASES[mode];
      if (law === undefined) return json({ fallback: true, text: null }, 400);
      const delay = Math.round(asNum(f['delayMinutes']));
      const pct = asNum(f['pct']); const amount = asNum(f['amount']);
      const distanceKm = Math.round(asNum(f['distanceKm']));
      const cacheKey = `gen:${mode}:${String(delay)}:${String(pct)}:${String(Math.round(amount * 100))}:${String(distanceKm)}`;
      const hit = await env.CACHE.get(cacheKey);
      if (hit !== null) return json({ fallback: false, text: hit, source: 'cache' });
      const prompt = [
        'You restate a statute-backed result in plain English for a stressed passenger.',
        'HARD RULES: never change any number, percentage, article name or deadline; never invent law; never promise outcomes; in ≤90 words; end with "the statute record governs — verify at source."',
        `Regime record: ${law}`,
        `Engine result: mode=${mode}, delay=${String(delay)} min, band=${String(pct)}%, amount=${amount.toFixed(2)}, distance=${String(distanceKm)} km.`,
      ].join('\n');
      const out: unknown = await env.AI.run(MODEL, { messages: [{ role: 'user', content: prompt }], max_tokens: 160, temperature: 0.2 });
      const text = isObj(out) && typeof out['response'] === 'string' ? out['response'].slice(0, 900) : null;
      if (text === null) return json({ fallback: true, text: null });
      await env.CACHE.put(cacheKey, text, { expirationTtl: 60 * 60 * 24 * 45 });
      await env.CACHE.put(ipKey, String(n + 1), { expirationTtl: 60 * 60 * 26 });
      return json({ fallback: false, text, source: 'edge' });
    } catch {
      return json({ fallback: true, text: null }); /* never leak details; Tier 0 always stands */
    }
  },
};
