// Petty — claim-plan: bind a PAID Stripe Checkout session to the signed-in profile.
// Payment Links redirect here as https://<domain>/?billing=household&session_id={CHECKOUT_SESSION_ID}.
// The app posts that session id plus its Supabase JWT; we verify the session against the
// Stripe API, require the checkout email to match the account email, and flip profiles.plan
// to 'household' (service-role write; plan column is never writable by the client — see RLS).
// Idempotent and safe to retry. The stripe-webhook function remains the source of truth for
// subscription lifecycle (upgrade/cancel/downgrade) — claim-plan only GRANTS at checkout.
// Secrets (set via `supabase secrets set`): STRIPE_SECRET_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL
// Optional: PETTY_PRICE_TIERS — JSON map { "price_abc123": "premium" | "team" | "org" } for paid-tier tracking.
// Optional in body: "ref" — referral code from the buyer's pending link; flat verified referral credit ($8.88
// to the REFERRER's Stripe customer balance, only if referrer is a paying Premium customer, never self, ≤6 per rolling 12mo).
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { decideReferral, REFERRAL_CAP, REFERRAL_REWARD_USD } from '../_shared/referral-core.ts';

const STRIPE_KEY = Deno.env.get('STRIPE_SECRET_KEY') ?? '';
const SUPA_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const PRICE_TIERS: Record<string, string> = (() => {
  try { const raw = Deno.env.get('PETTY_PRICE_TIERS'); if (!raw) return {}; const v = JSON.parse(raw) as unknown; if (typeof v !== 'object' || v === null) return {}; const out: Record<string, string> = {}; for (const [k, val] of Object.entries(v)) { if (typeof val === 'string' && ['premium', 'team', 'org'].includes(val)) out[k] = val; } return out; } catch { return {}; }
})();

const json = (code: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status: code, headers: { 'content-type': 'application/json' } });
const newSaltHex = (): string =>
  [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');

serve(async req => {
  if (req.method !== 'POST') return json(405, { ok: false, error: 'method' });
  if (!STRIPE_KEY || !SERVICE) return json(500, { ok: false, error: 'misconfigured' });
  const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '').trim();
  if (!jwt) return json(401, { ok: false, error: 'sign-in required' });
  let sessionId = '';
  let ref = '';
  try {
    const parsed = await req.json() as Record<string, unknown>;
    sessionId = typeof parsed['session_id'] === 'string' ? parsed['session_id'] : '';
    ref = typeof parsed['ref'] === 'string' ? parsed['ref'].trim() : '';
  } catch { return json(400, { ok: false, error: 'bad body' }); }
  if (!/^cs_[a-zA-Z0-9_]+$/.test(sessionId)) return json(400, { ok: false, error: 'bad session id' });
  if (ref !== '' && !/^[A-Za-z0-9_-]{12,48}$/.test(ref)) ref = ''; /* malformed referral code is dropped silently — no PII */

  const sb = createClient(SUPA_URL, SERVICE, { auth: { persistSession: false } });
  const { data: userData, error: userErr } = await sb.auth.getUser(jwt);
  const user = userData?.user;
  if (userErr || !user?.email) return json(401, { ok: false, error: 'sign-in required' });

  const stripeRes = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
    headers: { Authorization: `Bearer ${STRIPE_KEY}` },
  });
  if (!stripeRes.ok) return json(502, { ok: false, error: 'stripe lookup failed' });
  const session = await stripeRes.json() as {
    mode?: string; status?: string; payment_status?: string;
    customer?: string | null; subscription?: string | null;
    customer_details?: { email?: string | null } | null;
    customer_email?: string | null;
  };
  /* Paid tier — detect from the bought price when PETTY_PRICE_TIERS is configured; default premium. */
  let paidTier = 'premium';
  try {
    const liRes = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}/line_items`, { headers: { Authorization: `Bearer ${STRIPE_KEY}` } });
    if (liRes.ok) {
      const li = await liRes.json() as { data?: { price?: { id?: string | null } | null }[] };
      const priceId = li.data?.[0]?.price?.id;
      if (typeof priceId === 'string' && (PRICE_TIERS[priceId] ?? '') !== '') paidTier = PRICE_TIERS[priceId];
    }
  } catch { /* line items are best-effort — the plan is granted regardless, marked premium */ }
  const email = (session.customer_details?.email ?? session.customer_email ?? '').toLowerCase();
  const paid = session.status === 'complete' && (session.payment_status === 'paid' || session.payment_status === 'no_payment_required');
  if (session.mode !== 'subscription' || !paid) return json(402, { ok: false, error: 'session is not a completed subscription' });
  if (!email || email !== user.email.toLowerCase()) {
    return json(409, { ok: false, error: 'this checkout used a different email — sign in with the checkout email to claim' });
  }

  // Profile may not exist yet (first sign-in before any sync) — create it with a fresh KDF salt.
  const { data: existingRaw, error: selErr } = await sb.from('profiles').select('id').eq('id', user.id).maybeSingle();
  if (selErr) return json(500, { ok: false, error: 'profile lookup failed' });
  if (!existingRaw) {
    const { error: insErr } = await sb.from('profiles').insert({ id: user.id, email: user.email.toLowerCase(), sync_salt: newSaltHex() });
    if (insErr) return json(500, { ok: false, error: 'profile create failed' });
  }
  const { error: updErr } = await sb.from('profiles')
    .update({ plan: 'household', plan_tier: paidTier, ...(typeof session.customer === 'string' ? { stripe_customer_id: session.customer } : {}) })
    .eq('id', user.id);
  if (updErr) return json(500, { ok: false, error: 'plan update failed' });
  if (typeof session.subscription === 'string') {
    // Best-effort record; the webhook upserts the same row — never fail the grant over this.
    await sb.from('subscriptions').upsert({
      user_id: user.id, stripe_customer_id: typeof session.customer === 'string' ? session.customer : null,
      stripe_subscription_id: session.subscription, status: 'active', updated_at: new Date().toISOString(),
    }, { onConflict: 'stripe_subscription_id' });
  }
  /* ---------- flat verified referral ($8.88 to the referrer's Stripe balance) ---------- */
  let referral: Record<string, unknown> = { status: 'absent' };
  if (ref !== '') {
    try {
      const { data: codeRow } = await sb.from('referral_codes').select('referrer').eq('code', ref).maybeSingle();
      const referrerId = typeof codeRow?.referrer === 'string' ? codeRow.referrer : null;
      /* Referrer facts (best effort): only query when the ids differ — a self-checkout never needs profile data. */
      let refCustomer: string | null = null;
      let rollingRewarded = 0;
      if (referrerId !== null && referrerId !== user.id) {
        const { data: refProfile } = await sb.from('profiles').select('stripe_customer_id, plan').eq('id', referrerId).maybeSingle();
        refCustomer = typeof refProfile?.stripe_customer_id === 'string' ? refProfile.stripe_customer_id : null;
        if (refCustomer !== null) {
          const oneYearAgo = new Date(Date.now() - 365 * 86_400_000).toISOString();
          const { count } = await sb.from('referral_claims').select('id', { count: 'exact', head: true }).eq('referrer', referrerId).eq('rewarded', true).gt('rewarded_at', oneYearAgo);
          rollingRewarded = count ?? 0;
        }
      }
      const verdict = decideReferral({ referrerId, referredId: user.id, referrerStripeCustomerId: refCustomer, rewardedRolling12mo: rollingRewarded });
      if (verdict !== 'claimable') {
        referral = { status: verdict };
      } else {
        const { data: inserted, error: insCl } = await sb.from('referral_claims').insert({ code: ref, referrer: referrerId, referred: user.id, rewarded: false, reward_usd: REFERRAL_REWARD_USD }).select('id').single();
        if (insCl !== null) {
          referral = { status: 'claim-recorded', error: 'record-failed' };
        } else {
          /* Apply the credit — best effort; entitlement already granted above, never blocks. */
          const credit = await fetch('https://api.stripe.com/v1/invoiceitems', {
            method: 'POST',
            headers: { Authorization: `Bearer ${STRIPE_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ customer: refCustomer, amount: '-888', currency: 'usd', description: 'Petty referral credit — thank you for bringing a believer' }).toString(),
          });
          if (credit.ok) {
            await sb.from('referral_claims').update({ rewarded: true, rewarded_at: new Date().toISOString() }).eq('id', (inserted as { id: string }).id);
            referral = { status: 'rewarded', credit_usd: 8.88 };
          } else {
            const { data: c2 } = await credit.json().catch(() => ({})) as { error?: { message?: string } };
            referral = { status: 'credit-pending', stripe: typeof c2?.error?.message === 'string' ? c2.error.message : 'invoiceitem failed' };
          }
        }
      }
    } catch (e) {
      referral = { status: 'error', detail: e instanceof Error ? e.message : 'referral failed' };
    }
  }
  return json(200, { ok: true, plan: 'household', tier: paidTier, referral });
});
