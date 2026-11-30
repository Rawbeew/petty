/* Composition root — Petty.
   Structure: ambient layers → skip link → Navbar → statutory Ticker → view → legal frame.
   Each view owns exactly one job (P2). State lives at the leaves; composition here is static. */
import { useState, useEffect } from 'react';
import { LazyMotion, domAnimation } from 'motion/react';
import Navbar from './components/Navbar';
import Ticker from './components/Ticker';
import DailyBrief from './components/DailyBrief';
import ComplianceStrip from './components/ComplianceStrip';
import RadarView from './components/RadarView';
import GuardView from './components/GuardView';
import RecoverView from './components/RecoverView';
import VaultView from './components/VaultView';
import ErrorBoundary from './components/ErrorBoundary';
import { CaseProvider } from './components/CaseProvider';
import { setPlan, BILLING } from './config/billing';
import { safeGet, safeSet } from './lib/safeStorage';
import { claimHouseholdPlan, isSupabaseConfigured, onAuthChange, fetchServerPlan } from './lib/supabase';
import { claimGift, stashPendingGift, pendingGiftToken, clearPendingGift, refreshEntitlementFromServer } from './lib/gift';
import { stashReferral, isValidReferral, pendingReferral, clearPendingReferral } from './lib/referral';
import { setPlan as setPlanCached } from './config/billing';
import { track, flushTelemetry } from './lib/telemetry';
import { COUNTRY_PACKS } from './data/packs';
import type { CountryPack } from './data/packs';
import { packCodeFromLanguage, detectPackByGeolocation } from './lib/geo';
import { fireClockReminderIfDue } from './lib/notify';

export type ViewId = 'radar' | 'guard' | 'recover' | 'vault';

const US_PACK: CountryPack = COUNTRY_PACKS.find(p => p.code === 'US') ?? {
  code: 'US', name: 'United States', tier: 'launch', flag: '🇺🇸', currency: 'USD', ppp: null, regulators: [],
};
/* Auto-load the right desk for the visitor's language on first visit; remembered after.
   Native-language letters are a verification-gated roadmap lane — EN is the
   only complete letter corpus today and we never ship machine-translated statutes as verified. */
const detectPackCode = (): string => {
  const saved = safeGet('petty.pack');
  if (saved !== null && COUNTRY_PACKS.some(p => p.code === saved)) return saved;
  return typeof navigator !== 'undefined' ? packCodeFromLanguage(navigator.language) : 'US';
};

export default function App() {
  const [packCode, setPackCode] = useState(detectPackCode);
  /* Stripe Payment Link success URL lands as ?billing=household&session_id=cs_… — captured in the
     initializer (before first paint). NOTHING unlocks here or anywhere else without a server-verified
     claim: the initializer only scrubs the URL and remembers the session id. */
  const [billingReturn, setBillingReturn] = useState<{ sessionId: string | null; preset: string | null } | null>(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get('billing') !== 'household') return null;
    const sessionId = url.searchParams.get('session_id') ?? '';
    url.searchParams.delete('billing');
    url.searchParams.delete('session_id');
    window.history.replaceState(null, '', url.pathname + (url.searchParams.toString() ? `?${url.searchParams}` : ''));
    if (!sessionId.startsWith('cs_')) return { sessionId: null, preset: 'noref' };
    if (!isSupabaseConfigured()) return { sessionId: null, preset: 'accounts-off' };
    return { sessionId, preset: null };
  });
  const [justJoined, setJustJoined] = useState(billingReturn !== null);
  /* Preset states (no checkout reference / accounts not configured) are known at capture time — set once here, never in an effect. */
  const [claimNote, setClaimNote] = useState<string | null>(() => billingReturn?.preset ?? null);
  const [referralNote, setReferralNote] = useState<string | null>(null);
  useEffect(() => {
    if (billingReturn === null) return;
    const { sessionId } = billingReturn;
    if (sessionId === null) return; /* preset already shown via claimNote — nothing to verify */
    let cancelled = false;
    void claimHouseholdPlan(sessionId, pendingReferral() ?? undefined).then(r => {
      if (cancelled) return;
      if (r.status === 'verified') {
        setClaimNote('verified');
        setPlan('household');
        const refNote = r.referral === 'rewarded' ? 'Your referrer earned the $8.88 credit — thank you for keeping this desk funded.'
          : r.referral === 'cap-reached' ? 'Your referrer already used this year’s credit cap — you still joined the right desk.'
          : r.referral === 'referrer-not-paying' ? 'The person who shared the link earns credit only while they’re Premium — right now they’re on the free law.'
          : r.referral === 'already-counted' ? 'This account was already counted for a referral credit.'
          : r.referral === 'unknown-code' ? 'The referral code on this link wasn’t recognised — no credit moved, and nothing is lost.' : null;
        if (refNote !== null) setReferralNote(refNote);
        clearPendingReferral();
      }
      else if (r.status === 'auth-required') setClaimNote('signin');
      else setClaimNote('pending');
      setBillingReturn(null);
    });
    return () => { cancelled = true; };
  }, [billingReturn]);
  /* Gift links land as ?gift=<token> — captured in the initializer (before first paint), URL scrubbed.
     The token is STASHED so the claim can auto-fire when/if accounts come online. No entitlement
     is granted by the URL alone — the server (claim-gift) is always the judge. */
  const [giftReturn, setGiftReturn] = useState<string | null>(() => {
    const url = new URL(window.location.href);
    const token = url.searchParams.get('gift');
    if (token === null) return null;
    url.searchParams.delete('gift');
    window.history.replaceState(null, '', url.pathname + (url.searchParams.toString() ? `?${url.searchParams}` : ''));
    if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return 'bad-token';
    stashPendingGift(token);
    return token;
  });
  const [giftNote, setGiftNote] = useState<string | null>(() => {
    if (giftReturn === 'bad-token') return 'That gift link was malformed — nothing was granted.';
    if (giftReturn !== null && !isSupabaseConfigured()) return 'Gift saved on this device — it activates the day accounts and billing go live. Until then: nothing unlocked, and nothing charges.';
    return null;
  });
  useEffect(() => {
    if (giftReturn === null || giftReturn === 'bad-token' || !isSupabaseConfigured()) return;
    let cancelled = false;
    void claimGift(giftReturn).then(r => {
      if (cancelled) return;
      if (r.status === 'claimed') setGiftNote(r.trialUntil !== undefined ? `A household gifted you Premium until ${new Date(r.trialUntil).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })} — the whole cabinet, on their faith in you.` : 'A household gifted you Premium.');
      else if (r.status === 'auth-required') setGiftNote('Sign in (Account button) with any email — your gifted week waits for the signature.');
      else if (r.status === 'already-claimed') setGiftNote('This gift was already claimed — ask your household for the fresh link.');
      else if (r.status === 'self-gift') setGiftNote('That link was minted by this device — gifts are for other households.');
      else if (r.status === 'not-found') setGiftNote('That gift link doesn’t exist — check the address.');
      else setGiftNote('The gift desk could not be reached — the link is saved and will retry on your next visit.');
      setGiftReturn(null);
    });
    return () => { cancelled = true; };
  }, [giftReturn]);
  /* Device-change insurance: on mount and on every sign-in, re-read entitlement from the SERVER rows —
     phone swapped, laptop reset, site data cleared: the plan and the gifted Premium come back by magic-link. */
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const tryPendingGift = async () => {
      const pending = pendingGiftToken();
      if (pending === null) return;
      const r = await claimGift(pending);
      if (r.status === 'claimed') setGiftNote('Your gifted Premium activated — the filing cabinet is open.');
      else if (r.status === 'unavailable' || r.status === 'auth-required') { /* keep pending — retries on next sign-in/mount */ }
      else clearPendingGift(); /* definitive failure — stop retrying */
    };
    const syncEntitlement = async () => {
      await refreshEntitlementFromServer();
      const serverPlan = await fetchServerPlan();
      if (serverPlan !== null) setPlanCached(serverPlan);
      await tryPendingGift();
    };
    void syncEntitlement();
    return onAuthChange(() => { void syncEntitlement(); });
  }, [giftReturn]);
  /* Referral link lands as ?ref=CODE — stash it (friend paid friend's price; referrer earns, verified server-side). */
  useState(() => {
    const url = new URL(window.location.href);
    const code = url.searchParams.get('ref');
    if (code === null) return null;
    url.searchParams.delete('ref');
    window.history.replaceState(null, '', url.pathname + (url.searchParams.toString() ? `?${url.searchParams}` : ''));
    if (isValidReferral(code)) stashReferral(code);
    return null;
  });
  const [view, setView] = useState<ViewId>('radar');
  /* Geolocation desk detection — BY FORCE (owner, 2026-11-29): on first visit, we ask for the
     device's location without waiting for a click. The browser can refuse (that's the platform's
     veto — there is no forced read); denial flips the desk back to language-region, and we never
     auto-ask again. Nav button remains for a manual re-detect. */
  const [locating, setLocating] = useState(false);
  const [locNote, setLocNote] = useState<string | null>(null);
  useEffect(() => {
    if (safeGet('petty.geo.asked') === '1' || !('geolocation' in navigator)) return;
    safeSet('petty.geo.asked', '1'); /* ask once — never re-prompt, even on revisits */
    void detectPackByGeolocation().then(r => {
      if (r.ok) {
        setPackCode(r.code);
        safeSet('petty.pack', r.code);
        setLocNote('Location gave us your desk — you can change it any time in the nav. Nothing is stored; the lookup already happened.');
      } else if (r.reason.startsWith('Permission not granted')) {
        setLocNote('No location for you — desk stays with your browser language. Ask for it again in the nav whenever you change your mind.');
      }
    });
  }, []);
  const locateDesk = () => {
    if (locating) return;
    setLocating(true);
    void detectPackByGeolocation().then(r => {
      if (r.ok) { setPackCode(r.code); safeSet('petty.pack', r.code); setLocNote(`Desk set from a one-time location lookup — nothing stored, nothing sent beyond the answer. Change it any time in the nav.`); }
      else setLocNote(r.reason);
      setLocating(false);
    });
  };
  /* Support-any-view bus: components dispatch 'petty:go-view' (e.g. the win-moment Premium nudge jumps to the Black Book pricing panel). */
  useEffect(() => {
    const onGo = (e: Event) => {
      const detail: unknown = e instanceof CustomEvent ? (e as CustomEvent<unknown>).detail : undefined;
      if (detail === 'radar' || detail === 'guard' || detail === 'recover' || detail === 'vault') setView(detail);
    };
    window.addEventListener('petty:go-view', onGo);
    return () => { window.removeEventListener('petty:go-view', onGo); };
  }, []);
  /* Quiet pings: fire at most one earned clock reminder on open (device-local, budgeted in lib/notify), then hourly. */
  useEffect(() => {
    void fireClockReminderIfDue();
    const t = window.setInterval(() => { void fireClockReminderIfDue(); }, 60 * 60 * 1000);
    return () => { window.clearInterval(t); };
  }, []);
  const pack = COUNTRY_PACKS.find(p => p.code === packCode) ?? US_PACK;
  /* Opt-in counters only — see src/lib/telemetry.ts. Default OFF; nothing leaves the device without the toggle. */
  useEffect(() => { track('app_open'); void flushTelemetry(); }, []);
  useEffect(() => { track(view === 'guard' ? 'view_guard' : view === 'recover' ? 'view_recover' : view === 'vault' ? 'view_vault' : 'view_radar'); }, [view]);

  return (
    <LazyMotion features={domAnimation} strict>
    <CaseProvider goComplaint={() => { setView('recover'); }}>
    <div className="relative h-screen flex flex-col overflow-hidden bg-[var(--bg)]" style={{ height: '100dvh' }}>
      {/* ambient layers — purely visual, screen-reader invisible */}
      <div aria-hidden className="aurora" />
      <div aria-hidden className="pointer-events-none absolute inset-0 noise" />
      <div aria-hidden className="pointer-events-none absolute inset-0 grid-drift" />

      <a href="#main" className="skip-link">Skip to content</a>

      <Navbar packs={COUNTRY_PACKS} active={pack} onPack={p => { setPackCode(p.code); safeSet('petty.pack', p.code); }} view={view} onView={setView} onLocate={locateDesk} locating={locating} />
      {referralNote !== null && (
        <div role="status" className="relative z-10 flex items-center justify-center gap-3 border-b border-[rgba(242,193,78,0.35)] bg-[rgba(242,193,78,0.08)] px-4 py-1.5 text-[11px] text-[var(--gold)]">
          <span>{referralNote}</span>
          <button onClick={() => { setReferralNote(null); }} className="mono text-[9px] underline underline-offset-2 hover:text-[var(--ink)]" aria-label="Dismiss">Dismiss</button>
        </div>
      )}
      {giftNote !== null && (
        <div role="status" className="relative z-10 flex items-center justify-center gap-3 border-b border-[rgba(242,193,78,0.35)] bg-[rgba(242,193,78,0.10)] px-4 py-1.5 text-[11px] text-[var(--gold)]">
          <span>{giftNote}</span>
          <button onClick={() => { setGiftNote(null); }} className="mono text-[9px] underline underline-offset-2 hover:text-[var(--ink)]" aria-label="Dismiss">Dismiss</button>
        </div>
      )}
      {locNote !== null && (
        <div role="status" className="relative z-10 flex items-center justify-center gap-3 border-b border-[rgba(89,213,240,0.35)] bg-[rgba(89,213,240,0.08)] px-4 py-1.5 text-[11px] text-[var(--cyan)]">
          <span>{locNote}</span>
          <button onClick={() => { setLocNote(null); }} className="mono text-[9px] underline underline-offset-2 hover:text-[var(--ink)]" aria-label="Dismiss">Dismiss</button>
        </div>
      )}
      <Ticker />
      <DailyBrief onGo={setView} />
      {justJoined && (
        <div role="status" className="relative z-10 flex items-center justify-center gap-3 border-b border-[rgba(242,193,78,0.35)] bg-[rgba(242,193,78,0.12)] px-4 py-1.5 text-[11px] text-[var(--gold)]">
          <span>{claimNote === 'verified'
            ? <>Welcome to {BILLING.planName} — <strong>verified by your billing</strong>. Manage or cancel anytime via the Stripe portal.</>
            : claimNote === 'signin'
              ? <>Welcome to {BILLING.planName} — recorded on this device. <strong>Sign in with the checkout email</strong> to attach the plan to your account (optional vault sync lives there).</>
              : <>Welcome to {BILLING.planName} — recorded on this device. Manage or cancel anytime via the Stripe portal.</>}</span>
          <button onClick={() => { setJustJoined(false); }} className="mono text-[9px] underline underline-offset-2 hover:text-[var(--ink)]" aria-label="Dismiss">Dismiss</button>
        </div>
      )}

      <main id="main" className="relative flex-1 min-h-0" tabIndex={-1}>
        <ErrorBoundary key={view} label={view === 'guard' ? 'Receipts' : view === 'recover' ? 'Comeuppance' : view === 'vault' ? 'The Black Book' : 'Side-Eye'}>
          {view === 'radar' && <RadarView pack={pack} />}
          {view === 'guard' && <GuardView pack={pack} />}
          {view === 'recover' && <RecoverView pack={pack} />}
          {view === 'vault' && <VaultView pack={pack} />}
        </ErrorBoundary>
      </main>

      <ComplianceStrip />
    </div>
    </CaseProvider>
    </LazyMotion>
  );
}
