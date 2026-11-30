/* GiftPanel — “Give Premium.” A verified Premium household mints one-time links;
 * the minter picks how long the gift lasts (1/3/5/7/14/21/30/60/90/180 days); the invitee’s
 * account binds it server-side (claim-gift, service role) for exactly those days.
 * Same site, same desk — the difference is the filing cabinet being open for the days they need.
 * Nothing here unlocks anything unless claim-gift said so. */
import { useState } from 'react';
import { Gift, Link2, Copy, Check, Crown } from 'lucide-react';
import { getPlan, giftTrialStatus } from '../config/billing';
import { isSupabaseConfigured } from '../lib/supabase';
import { GIFT_DAYS, GIFT_TIERS, tierMintable, entitledTier, mintGiftToken, recordMintedGift, listMintedGifts, registerMint, giftLink, cachedTrialTier, type MintedGift, type GiftDays, type GiftTier } from '../lib/gift';

export default function GiftPanel() {
  const plan = getPlan();
  const supaLive = isSupabaseConfigured();
  const [minted, setMinted] = useState<MintedGift[]>(() => listMintedGifts());
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const held = plan === 'household' ? (entitledTier() ?? 'premium') : null; /* paid but tier untracked → premium default */
  const mintable = tierMintable(held);
  const [tier, setTier] = useState<GiftTier>('premium');
  const giftTierNow = cachedTrialTier();
  const [days, setDays] = useState<GiftDays>(() => {
    try {
      const n = Number(window.localStorage.getItem('petty.gift.days'));
      const found = GIFT_DAYS.find(d => d === n);
      return found ?? 7;
    } catch { return 7; }
  });

  const pick = (d: GiftDays) => { setDays(d); try { window.localStorage.setItem('petty.gift.days', String(d)); } catch { /* ignore */ } };
  const mint = () => {
    const token = mintGiftToken();
    recordMintedGift(token, days, tier);
    setMinted(listMintedGifts());
    setShareNote(null);
    void registerMint(token, days, tier).then(r => {
      if (r === 'failed') setShareNote('Minted, but the server could not register this link (sign in on this device first) — it may not bind. Try again while signed in.');
    });
  };
  const copyLink = (token: string) => {
    const link = giftLink(typeof window !== 'undefined' ? window.location.origin : '', token);
    const done = (ok: boolean) => { setCopied(ok); setShareNote(ok ? 'Link copied — hand it to your household, face to face.' : 'Copy blocked — the link text is selectable above; copy it by hand.'); window.setTimeout(() => { setCopied(false); }, 2400); };
    const clip: Clipboard | undefined = typeof navigator !== 'undefined' && typeof navigator.clipboard === 'object' ? navigator.clipboard : undefined;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      navigator.share({ title: 'Petty — a gift of Premium', text: 'Petty Premium, on me — the days you need:', url: link }).then(() => { done(true); }, () => {
        if (clip !== undefined) void clip.writeText(link).then(() => { done(true); }, () => { done(false); }); else done(false);
      });
      return;
    }
    if (clip !== undefined) void clip.writeText(link).then(() => { done(true); }, () => { done(false); }); else done(false);
  };
  const latest = minted[0];
  const trial = giftTrialStatus();
  const trialActive = trial.active;

  return (
    <section className="panel p-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(242,193,78,0.12)] text-[var(--gold)]"><Gift size={16} /></div>
          <div>
            <div className="mono text-[9px] tracking-[0.3em] text-[var(--gold)]">GIVE PREMIUM — A HOUSEHOLD GIFT</div>
            <h2 className="font-display text-base mt-0.5">Their week, their month, their recovery — you pick how long. One link.</h2>
          </div>
        </div>
        {trialActive && <span className="chip chip-gold"><Crown size={10} />GIFT · {giftTierNow?.toUpperCase() ?? 'PREMIUM'} ACTIVE</span>}
      </div>

      {plan === 'household' ? (
        <>
          <p className="text-[11px] text-[var(--dim)] mt-3 leading-relaxed">You verified Premium on this account. Pick how long the gift lasts, mint one link, and hand it to a household member — their account, their sign-in. One claim per link, binding their account server-side for exactly the days you chose; self-gifts don’t bind. Clearing site data on their device changes nothing — the grant lives on the account now.</p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5" role="group" aria-label="Subscription tier to gift">
            {GIFT_TIERS.map(t => {
              const live = mintable.includes(t);
              return (
                <button key={t} onClick={() => { if (live) setTier(t); }} disabled={!live} aria-pressed={tier === t}
                  title={live ? `You hold ${held} — minting ${t} gifts` : t === 'premium' ? '' : `Holds ${t.toUpperCase()} to mint ${t.toUpperCase()} gifts — upgrade your plan first`}
                  className={`rounded-lg border px-3 py-1.5 mono text-[9px] tracking-[0.15em] uppercase transition-colors ${!live ? 'border-[var(--line)] text-[var(--faint)] opacity-60 cursor-not-allowed' : tier === t ? 'border-[var(--gold)] bg-[rgba(242,193,78,0.12)] text-[var(--gold)]' : 'border-[var(--line2)] text-[var(--dim)] hover:text-[var(--ink)]'}`}>
                  {t}
                </button>
              );
            })}
            <span className="mono text-[7px] text-[var(--faint)] ml-1">minting follows the plan you hold{giftTierNow !== null ? ` · your gifted tier: ${giftTierNow}` : ''}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Gift duration in days">
            {GIFT_DAYS.map(d => (
              <button key={d} onClick={() => { pick(d); }} aria-pressed={days === d}
                className={`rounded-lg border px-2.5 py-1.5 mono text-[9px] tracking-[0.15em] uppercase transition-colors ${days === d ? 'border-[var(--gold)] bg-[rgba(242,193,78,0.12)] text-[var(--gold)]' : 'border-[var(--line2)] text-[var(--dim)] hover:text-[var(--ink)]'}`}>{d}d</button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button onClick={mint} className="rounded-xl bg-[var(--gold)] px-4 py-2 mono text-[9px] tracking-[0.2em] uppercase font-bold text-black hover:bg-[var(--gold2)]">Mint a {days}-day gift</button>
            {latest && (
              <button onClick={() => { copyLink(latest.token); }} className="flex items-center gap-1.5 rounded-xl border border-[var(--gold)] text-[var(--gold)] px-4 py-2 mono text-[9px] tracking-[0.2em] uppercase hover:bg-[rgba(242,193,78,0.08)]">
                {copied ? <Check size={11} /> : <Copy size={11} />}{copied ? 'Copied' : 'Share the latest link'}
              </button>
            )}
          </div>
          {latest && (
            <p className="mono text-[8px] text-[var(--dim)] mt-2 break-all"><Link2 size={10} className="inline mr-1" />{giftLink(typeof window !== 'undefined' ? window.location.origin : '', latest.token)}</p>
          )}
          {shareNote !== null && <p className="mono text-[8.5px] text-[var(--cyan)] mt-2">{shareNote}</p>}
          {minted.length > 0 && (
            <>
              <ul className="mt-3 space-y-1 mono text-[8px] text-[var(--dim)]">
                {minted.slice(0, 4).map(g => <li key={g.token} className="flex items-center justify-between gap-3"><span className="truncate">{giftLink(typeof window !== 'undefined' ? window.location.origin : '', g.token)}</span><span className="shrink-0 text-[var(--gold)]">{g.days}d · {g.tier}</span></li>)}
              </ul>
              <p className="mono text-[8px] text-[var(--dim)] mt-2">{minted.length} link{minted.length === 1 ? '' : 's'} minted from this browser · each binds once, to another account, for the picked days · claims are validated server-side — never honor, never local-only.</p>
            </>
          )}
          {!supaLive && <p className="mono text-[8px] text-[var(--gold)] border border-[rgba(242,193,78,0.35)] rounded-lg px-2 py-1.5 mt-2">MINT NOW, BIND LATER — accounts are not configured yet. Links minted here are recorded; they will bind when accounts + billing go live. Nothing unlocks today.</p>}
        </>
      ) : (
        <>
          <p className="text-[11px] text-[var(--dim)] mt-3 leading-relaxed">Someone in your household verified Premium and can mint one of these for you right now — your account, for however long they pick — 1, 3, 5, 7, 14, 21, 30, 60, 90 or 180 days — the whole filing cabinet. Ask them to open this panel, pick the days, press <strong className="text-[var(--ink)]">Mint a gift link</strong>, and hand it over. No cost to either of you; not for sale; cannot be re-gifted by you.</p>
          {trialActive && <p className="mono text-[8.5px] text-[var(--gold)] mt-2 flex items-center gap-1.5"><Crown size={11} />You were gifted Premium — it ends {trial.untilLabel}.</p>}
          {!supaLive && <p className="mono text-[8px] text-[var(--dim)] mt-2">Gifting is built but dormant until accounts go live — until then, this panel says so rather than pretend.</p>}
        </>
      )}
    </section>
  );
}
