/* ReferralPanel — “Bring a believer.” Flat, verified, capped.
 * The friend pays full price (no discount, ever). The referrer (premium with a Stripe
 * customer on file) earns $8.88 credit, ≤6 per rolling 12 months — enforced server-side
 * in claim-plan. No codes to guess, no metering, no honor system, law stays free. */
import { useState, useEffect } from 'react';
import { Users, Link2, Check, ShieldCheck } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import { getPlan } from '../config/billing';
import { myReferralCode, myReferralClaims, referralLink } from '../lib/referral';
import { cx } from '../lib/ui';

export default function ReferralPanel() {
  const [code, setCode] = useState<string | null>(null);
  const [stats, setStats] = useState<{ total: number; rewarded: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const live = isSupabaseConfigured();
  const premium = getPlan() === 'household';

  useEffect(() => {
    if (!live) return;
    const state = { cancelled: false }; /* object so the guard isn't narrowed away in the async closure */
    void (async () => {
      const [c, s] = await Promise.all([myReferralCode(), myReferralClaims()]);
      if (state.cancelled) return;
      setCode(c);
      setStats(s);
    })();
    return () => { state.cancelled = true; };
  }, [live]);

  const copy = () => {
    if (code === null) return;
    const link = referralLink(typeof window !== 'undefined' ? window.location.origin : '', code);
    const done = (ok: boolean) => { setCopied(ok); setNote(ok ? 'Link copied — one person, one honest desk.' : 'Copy blocked — long-press the link to copy it by hand.'); window.setTimeout(() => { setCopied(false); }, 2400); };
    const viaClipboard = (): void => {
      try {
        void navigator.clipboard.writeText(link).then(() => { done(true); }, () => { done(false); });
      } catch { done(false); }
    };
    if (typeof navigator.share === 'function') {
      navigator.share({ title: 'Petty', text: 'Petty — the complaint desk that answers to the citizen, not the counter.', url: link }).then(() => { done(true); }, () => { viaClipboard(); });
      return;
    }
    viaClipboard();
  };

  return (
    <section className="panel p-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(89,213,240,0.10)] text-[var(--cyan)]"><Users size={16} /></div>
          <div>
            <div className="mono text-[9px] tracking-[0.3em] text-[var(--cyan)]">BRING A BELIEVER — FLAT, VERIFIED, CAPPED</div>
            <h2 className="font-display text-base mt-0.5">They pay full price. You earn $8.88 when they do.</h2>
          </div>
        </div>
        {stats !== null && <span className="mono text-[9px] text-[var(--dim)]">{stats.rewarded} REWARDED · {stats.total} LINKED</span>}
      </div>
      <p className="text-[11px] text-[var(--dim)] mt-3 leading-relaxed">
        No discount for your person — the founding price is the founding price. <strong className="text-[var(--ink)]">When they check out as Premium and it clears, $8.88 lands as credit on your Stripe balance</strong> — up to 6 credits in a rolling year.
        Credit requires your own active Premium (that’s what makes it verified, not hopeful), never works for your own checkout, and only pays out once per paid account — ever. The free law stays free for both of you.
      </p>
      {live ? (
        code !== null ? (
          <>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button onClick={copy} className={cx('flex items-center gap-1.5 rounded-xl border px-4 py-2 mono text-[9px] tracking-[0.2em] uppercase transition-colors', copied ? 'border-[var(--green)] text-[var(--green)]' : 'border-[var(--cyan)] text-[var(--cyan)] hover:bg-[rgba(89,213,240,0.08)]')}>
                {copied ? <Check size={11} /> : <Link2 size={11} />}{copied ? 'Copied' : 'Copy your referral link'}
              </button>
              <button onClick={() => { setLoading(true); void Promise.all([myReferralCode(), myReferralClaims()]).then(([c, s]) => { setCode(c); setStats(s); setNote(null); }).finally(() => { setLoading(false); }); }} className="rounded-xl border border-[var(--line2)] px-4 py-2 mono text-[9px] tracking-[0.2em] uppercase text-[var(--dim)] hover:text-[var(--ink)]">{loading ? 'Refreshing…' : 'Refresh count'}</button>
            </div>
            <p className="mono text-[8px] text-[var(--dim)] mt-2 break-all"><Link2 size={10} className="inline mr-1" />{referralLink(typeof window !== 'undefined' ? window.location.origin : '', code)}</p>
            {note !== null && <p className="mono text-[8.5px] text-[var(--cyan)] mt-2 flex items-center gap-1.5"><ShieldCheck size={11} />{note}</p>}
            {!premium && <p className="mono text-[8px] text-[var(--gold)] border border-[rgba(242,193,78,0.35)] rounded-lg px-2 py-1.5 mt-2">YOUR LINK WORKS — but credit lands only while you’re Premium yourself (your own claim, same verification). Until then it’s a good deed, plain and simple.</p>}
          </>
        ) : (
          <p className="mono text-[8.5px] text-[var(--dim)] mt-3">Sign in (Account button) to mint your referral link.</p>
        )
      ) : (
        <p className="mono text-[8.5px] text-[var(--dim)] mt-3 border border-dashed border-[var(--line2)] rounded-lg px-2 py-1.5">Referrals are built and dormant — they switch on the day accounts and billing go live (see the billing section). Until then this panel grants nothing, and says so.</p>
      )}
    </section>
  );
}
