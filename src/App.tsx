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
import { claimHouseholdPlan, isSupabaseConfigured } from './lib/supabase';
import { track, flushTelemetry } from './lib/telemetry';
import { COUNTRY_PACKS } from './data/packs';
import type { CountryPack } from './data/packs';

export type ViewId = 'radar' | 'guard' | 'recover' | 'vault';

const US_PACK: CountryPack = COUNTRY_PACKS.find(p => p.code === 'US') ?? {
  code: 'US', name: 'United States', tier: 'launch', flag: '🇺🇸', currency: 'USD', ppp: null, regulators: [],
};

export default function App() {
  const [packCode, setPackCode] = useState('US');
  /* Stripe Payment Link success URL lands as ?billing=household — captured in the
     initializer (before first paint): self-reported, on-device, no server involved. */
  /* Capture the checkout return before first paint; the claim runs after mount. */
  const [billingReturn, setBillingReturn] = useState<{ sessionId: string | null } | null>(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get('billing') !== 'household') return null;
    setPlan('household'); /* honor-system until (and unless) the server agrees */
    const sessionId = url.searchParams.get('session_id') ?? '';
    url.searchParams.delete('billing');
    url.searchParams.delete('session_id');
    window.history.replaceState(null, '', url.pathname + (url.searchParams.toString() ? `?${url.searchParams}` : ''));
    return { sessionId: sessionId.startsWith('cs_') ? sessionId : null };
  });
  const [justJoined, setJustJoined] = useState(billingReturn !== null);
  const [claimNote, setClaimNote] = useState<string | null>(null);
  useEffect(() => {
    if (billingReturn === null) return;
    const { sessionId } = billingReturn;
    if (sessionId === null || !isSupabaseConfigured()) return; /* honor-system banner stands */
    let cancelled = false;
    void claimHouseholdPlan(sessionId).then(r => {
      if (cancelled) return;
      if (r.status === 'verified') { setClaimNote('verified'); setPlan('household'); }
      else if (r.status === 'auth-required') setClaimNote('signin');
      else setClaimNote('pending');
      setBillingReturn(null);
    });
    return () => { cancelled = true; };
  }, [billingReturn]);
  const [view, setView] = useState<ViewId>('radar');
  const pack = COUNTRY_PACKS.find(p => p.code === packCode) ?? US_PACK;
  /* Opt-in counters only — see src/lib/telemetry.ts. Default OFF; nothing leaves the device without the toggle. */
  useEffect(() => { track('app_open'); void flushTelemetry(); }, []);
  useEffect(() => { track(view === 'guard' ? 'view_guard' : view === 'recover' ? 'view_recover' : view === 'vault' ? 'view_vault' : 'view_radar'); }, [view]);

  return (
    <LazyMotion features={domAnimation} strict>
    <CaseProvider goComplaint={() => { setView('recover'); }}>
    <div className="relative h-screen flex flex-col overflow-hidden bg-[var(--bg)]">
      {/* ambient layers — purely visual, screen-reader invisible */}
      <div aria-hidden className="aurora" />
      <div aria-hidden className="pointer-events-none absolute inset-0 noise" />
      <div aria-hidden className="pointer-events-none absolute inset-0 grid-drift" />

      <a href="#main" className="skip-link">Skip to content</a>

      <Navbar packs={COUNTRY_PACKS} active={pack} onPack={p => { setPackCode(p.code); }} view={view} onView={setView} />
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
