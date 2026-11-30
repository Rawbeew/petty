/* Petty — edge coach: the ONLY optional generative lane. $0-first, provider-chained, never load-bearing.
 * Chain: Hugging Face (only if owner sets PROVIDER=hf + HF_TOKEN secret) → Cloudflare Workers AI → Tier-0 fallback.
 * Each request is stateless, isolated (V8 isolate — the edge's microVM), nothing persisted except:
 *   gen:*  — content-addressed cache of GENERIC short explanations (45d TTL)
 *   ip:*   — per-IP daily counter (TTL 26h) — abuse guard, NOT a business constraint; PETTY_DAILY_CAP raises it at deploy
 * No user free-text enters this function via v1 (structured engine fields only); a future free-text lane requires an
 * explicit consent copy + redaction + owner sign-off — see DEPLOYMENT.md §8 and the internal free-inference doc.
 * Deploy: npx wrangler deploy -c wrangler.toml  (owner's Cloudflare account — never an agent's.) */

export interface Env {
  AI: { run: (model: string, input: unknown) => Promise<unknown> };
  CACHE: { get: (k: string) => Promise<string | null>; put: (k: string, v: string, o?: { expirationTtl?: number }) => Promise<void> };
  /** 'cf' (default) | 'hf'. Owner-set at deploy; switching providers is a wrangler.toml edit + redeploy, nothing else. */
  PROVIDER?: string;
  /** Optional — only used when PROVIDER=hf. A Hugging Face READ token stored as a Worker SECRET: npx wrangler secret put HF_TOKEN */
  HF_TOKEN?: string;
  /** Daily per-IP call budget, default 30. Raise at scale without code changes (e.g. '300'). */
  PETTY_DAILY_CAP?: string;
}

const MODEL_CF = '@cf/meta/llama-3.2-3b-instruct'; /* free daily allocation — verify catalogue name at deploy */
const MODEL_HF = 'meta-llama/Llama-3.2-3B-Instruct'; /* needs HF token; cold-starts possible */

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

const cfGenerate = async (ai: Env['AI'], prompt: string): Promise<string | null> => {
  try {
    const out: unknown = await ai.run(MODEL_CF, { messages: [{ role: 'user', content: prompt }], max_tokens: 160, temperature: 0.2 });
    const text = isObj(out) && typeof out['response'] === 'string' ? out['response'] : null;
    return text === null ? null : text.slice(0, 900);
  } catch { return null; }
};

const hfGenerate = async (token: string, prompt: string): Promise<string | null> => {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => { ctrl.abort(); }, 12000);
    const res = await fetch(`https://api-inference.huggingface.co/models/${MODEL_HF}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ inputs: prompt, parameters: { max_new_tokens: 160, temperature: 0.2, return_full_text: false }, options: { wait_for_model: true } }),
      signal: ctrl.signal,
    });
    clearTimeout(t);
    if (!res.ok) return null;
    const body: unknown = await res.json();
    if (Array.isArray(body) && isObj(body[0]) && typeof body[0]['generated_text'] === 'string') return body[0]['generated_text'].slice(0, 900);
    if (isObj(body) && typeof body['generated_text'] === 'string') return body['generated_text'].slice(0, 900);
    return null;
  } catch { return null; }
};

const hash = (s: string): string => { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h.toString(36); };

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const json = (body: unknown, status = 200): Response => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    if (req.method !== 'POST') return json({ fallback: true, text: null }, 405);
    try {
      const cap = Math.max(1, Math.min(100000, Number(env.PETTY_DAILY_CAP ?? '30') || 30));
      const ip = req.headers.get('cf-connecting-ip') ?? 'local';
      const ipKey = `ip:${ip}:${new Date().toISOString().slice(0, 10)}`;
      const n = Number((await env.CACHE.get(ipKey)) ?? '0');
      if (Number.isFinite(n) && n >= cap) return json({ fallback: true, text: null, reason: 'budget reached — Tier 0 stands' });
      const body: unknown = await req.json().catch(() => null);
      if (!isObj(body) || !isObj(body['fields'])) return json({ fallback: true, text: null }, 400);
      const f = body['fields'];
      const mode = asStr(f['mode'], 16);
      const law = CASES[mode];
      if (law === undefined) return json({ fallback: true, text: null }, 400);
      const delay = Math.round(asNum(f['delayMinutes']));
      const pct = Math.round(asNum(f['pct'])); const amount = asNum(f['amount']);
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
      let text: string | null = null;
      if (env.PROVIDER === 'hf' && typeof env.HF_TOKEN === 'string' && env.HF_TOKEN.length > 10) {
        text = await hfGenerate(env.HF_TOKEN, prompt);   /* owner-chosen lane */
        if (text === null) text = await cfGenerate(env.AI, prompt); /* fail over to CF automatically */
      } else {
        text = await cfGenerate(env.AI, prompt);
      }
      if (text === null) return json({ fallback: true, text: null });
      await env.CACHE.put(cacheKey, text, { expirationTtl: 60 * 60 * 24 * 45 });
      await env.CACHE.put(ipKey, String((Number.isFinite(n) ? n : 0) + 1), { expirationTtl: 60 * 60 * 26 });
      return json({ fallback: false, text, source: env.PROVIDER === 'hf' ? 'hf' : 'edge' });
    } catch {
      return json({ fallback: true, text: null }); /* no detail leaks; Tier 0 always stands */
    }
  },
};
