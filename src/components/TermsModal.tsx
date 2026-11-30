/* Petty — Terms & honesty. Plain English, one screen, no scroll-walls.
   The persistent strip keeps its short version for md+; this is the full text. */
import { useEffect, useRef } from 'react';
import { useFocusTrap } from '../lib/useFocusTrap';
import { X, ShieldCheck } from 'lucide-react';

export default function TermsModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); };
  }, [onClose]);

  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef);

  return (
    <div ref={panelRef} className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label="Terms and honesty">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full sm:max-w-lg max-h-[85vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-[var(--line2)] bg-[var(--panel)] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg flex items-center gap-2"><ShieldCheck size={17} className="text-[var(--green)]" aria-hidden />Terms &amp; honesty</h2>
          <button onClick={onClose} aria-label="Close" className="p-2 rounded-lg hover:bg-[var(--panel2)] text-[var(--dim)] hover:text-[var(--ink)]"><X size={17} /></button>
        </div>
        <div className="text-[12.5px] leading-relaxed text-[#c9cddb] space-y-3">
          <p><strong className="text-[var(--ink)]">Petty is information, not legal, financial, or medical advice.</strong> Statutes are simplified for triage; fee figures, deadlines and SDR conversions are approximate and dated (see the “verified” stamp next to each figure). Verify against the linked primary source before filing, paying, or acting. You are responsible for what you file. Nothing here creates an attorney–client relationship.</p>
          <p><strong className="text-[var(--ink)]">Citation or silence.</strong> Every signal, settlement and registry entry names a source you can open. If a source is unreachable, bot-walled or unverifiable, it is labeled as such or omitted — never estimated, never invented. Failure states are part of the product, not error dialogs.</p>
          <p><strong className="text-[var(--ink)]">Petty never files anything for you.</strong> Every letter is a template with your facts; you send it. Flat subscription or free — never a success fee, never a percentage of recovery, never affiliated with any agency listed. Billing does not open until a dated announcement — today, nothing you do entails payment.</p>
          <p><strong className="text-[var(--ink)]">Your data stays on your device.</strong> The household ledger, case file, photos and reminders live in this browser’s storage on this device. Clearing site data deletes them. (Sign-in is optional and separate — see the Accounts clause below; it moves plan state, and only if you enable vault sync, ciphertext vault items — never photos.) The installable PWA caches only the static app shell — agency data is never cached. (The openFDA/FSA/NWS queries your browser makes are anonymous GETs to public government APIs, containing only your search term.)</p>
          <p><strong className="text-[var(--ink)]">Accounts (optional) — exactly what exists.</strong> If you sign in with a magic link, Petty stores: your email, your plan/billing state, and — only if you enable vault sync — AES-256-GCM <em>envelopes</em> of your Clockwatch and pantry items. The encryption key is derived from your vault passphrase and never leaves your device; losing it means the ciphertext is unrecoverable. The daily digest only ever contains dates (never titles), goes out only when a synced date is within 3 days, and can be switched off (no in-app toggle yet — write to the owner or delete your account). The one piece of plaintext metadata stored for sync is the <strong>routing date</strong> of a deadline or a tracked complaint’s follow-up (so an optional daily digest can say “a deadline exists on &lt;date&gt;”) — never the title, business, facts or resolution. Tracked complaints sync as ciphertext with the same passphrase. Photos never sync. Without an account, everything works on-device as before; the account is for billing state and sync only. Claiming a paid plan after checkout links your Stripe Checkout session id — Petty stores only your plan and Stripe customer id, never card data. Sign-in mail is sent via Resend; account data lives on Supabase.</p>
          <p><strong className="text-[var(--ink)]">How the app adapts — exactly what it watches.</strong> Petty’s analytics counters ship off by default (Vault → Privacy &amp; Telemetry): day × event × count, nothing with meaning, ever. Separately, the Daily Brief and The Drill adapt on this device to your taps — which lanes you engage, how often you answer right. That weighting is computed locally, holds no content and no identity, is never transmitted, and is erased by clearing site data. All Petty prices are USD-pegged. Vault reference lines show your browser’s language region, a purchasing-power-parity table (World Bank ICP), and — when the network allows — a refreshed mid-market FX rate (open.er-api.com, updated daily, cached 24h; NFEM quotes are shown dated); what you actually pay is always what the Stripe checkout shows. Petty has no VPN detector — no browser can truthfully ship one. Petty never asks for your location by itself — there is no automatic prompt. The desk falls back to your browser’s language region, or your own pick. Only when you tap the nav’s locate button does one lookup run (coordinates transit to OpenStreetMap Nominatim and nowhere else), used only to set your desk, never stored. Quiet pings are opt-in and off by default, budgeted at most two per week and one per local day, silent 21:00–07:00 by your device clock, composed on-device from your own clockwatch, and pausable with a single switch in the Black Book.</p>
          <p><strong className="text-[var(--ink)]">Open source, no warranty.</strong> Petty is licensed Apache-2.0. It is provided “as is”, without warranty of any kind. It is not affiliated with or endorsed by any regulator, court, agency, airline, insurer or retailer mentioned.</p>
          <p><strong className="text-[var(--ink)]">Scope and candor.</strong> Australia and the European Union are portal framing — no machine feed exists (verified 2026-11-26). Canada’s recall list is a weekly snapshot of Health Canada open data (verbatim, OGL-CA), never live. SDR rates auto-refresh weekly from two public sources; IMF remains the primary authority. One maintainer. Audits and “last verified” dates are snapshots in time — statutes and settlement windows change.</p>
          <p className="mono text-[10px] text-[var(--dim)]">Report errors or dead links: the GitHub repository’s issue tracker. Please quote the “verified” date shown next to any figure you challenge.</p>
        </div>
      </div>
    </div>
  );
}
