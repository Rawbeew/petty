// Petty — claim-gift: bind a minted gift token to the signed-in account.
// The app posts { token } plus its Supabase JWT; we verify the token against the gifts table
// (service role), reject self-gifts, and set profiles.plan_trial_until = now() + days (minter-picked, 1–180d).
// Secrets (same as claim-plan): SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL. Idempotent-safe to retry.
// Errors map honestly: 401 not signed in · 400 bad token · 403 self-gift · 404 not found · 409 already claimed.
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPA_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

const json = (code: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status: code, headers: { 'content-type': 'application/json' } });

serve(async req => {
  if (req.method !== 'POST') return json(405, { ok: false, error: 'method' });
  if (!SERVICE) return json(500, { ok: false, error: 'misconfigured' });
  const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '').trim();
  if (!jwt) return json(401, { ok: false, error: 'sign-in required' });
  let token = '';
  try {
    const parsed = await req.json() as Record<string, unknown>;
    token = typeof parsed['token'] === 'string' ? parsed['token'] : '';
  } catch { return json(400, { ok: false, error: 'bad body' }); }
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return json(400, { ok: false, error: 'bad token' });

  const sb = createClient(SUPA_URL, SERVICE, { auth: { persistSession: false } });
  const { data: userData, error: userErr } = await sb.auth.getUser(jwt);
  const user = userData?.user;
  if (userErr || !user) return json(401, { ok: false, error: 'sign-in required' });

  const { data: gift, error: giftErr } = await sb.from('gifts').select('token, created_by, claimed_at, days, tier').eq('token', token).maybeSingle();
  if (giftErr) return json(500, { ok: false, error: 'gift lookup failed' });
  if (gift === null) return json(404, { ok: false, error: 'gift not found' });
  const row = gift as { token: string; created_by: string; claimed_at: string | null; days: number | null; tier: string | null };
  if (row.claimed_at !== null) return json(409, { ok: false, error: 'gift already claimed' });
  const daysList = [1, 3, 5, 7, 14, 21, 30, 60, 90, 180];
  const days = typeof row.days === 'number' && daysList.includes(row.days) ? row.days : 7;
  const tiers = ['premium', 'team', 'org'];
  const tier = typeof row.tier === 'string' && tiers.includes(row.tier) ? row.tier : 'premium';
  if (row.created_by === user.id) return json(403, { ok: false, error: 'your own gift — the law is already yours; Premium is for your people' });

  // Claim the gift atomically. Two simultaneous claims: first wins, second gets 0 rows.
  const { data: claimed, error: claimErr } = await sb.from('gifts')
    .update({ claimed_by: user.id, claimed_at: new Date().toISOString() })
    .eq('token', token).is('claimed_at', null)
    .select('token');
  if (claimErr) return json(500, { ok: false, error: 'claim failed' });
  if (!Array.isArray(claimed) || claimed.length === 0) return json(409, { ok: false, error: 'gift already claimed' });

  const trialUntil = new Date(Date.now() + days * 86_400_000).toISOString();
  const { error: upErr } = await sb.from('profiles').update({ plan_trial_until: trialUntil, plan_trial_tier: tier }).eq('id', user.id);
  if (upErr) {
    // The gift is consumed but the trial didn't stick — roll the gift claim back so it isn't lost.
    await sb.from('gifts').update({ claimed_by: null, claimed_at: null }).eq('token', token);
    return json(500, { ok: false, error: 'trial grant failed — gift restored, try again' });
  }
  return json(200, { ok: true, plan_trial_until: trialUntil, days, tier });
});
