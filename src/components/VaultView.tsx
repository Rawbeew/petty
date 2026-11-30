import { Fragment, useEffect, useState } from 'react';
import { BookLock, ExternalLink, ShieldCheck, BadgeDollarSign, Sparkles, Code2, CheckCircle2, Circle, ChevronDown } from 'lucide-react';
import { COUNTRY_PACKS } from '../data/packs';
import { BILLING, isBillingConfigured, isTeamConfigured, isOrgConfigured, getPlan } from '../config/billing';
import { TELEMETRY_EVENTS, isTelemetryEnabled, setTelemetryEnabled, telemetryStatus, readCounters } from '../lib/telemetry';
import { isSupabaseConfigured, getCurrentUser, fetchServerPlan } from '../lib/supabase';
import type { CountryPack } from '../data/packs';
import { cx } from '../lib/ui';
import TariffWatch from './TariffWatch';
import QuietPings from './QuietPings';
import GiftPanel from './GiftPanel';
import ReferralPanel from './ReferralPanel';
import { getUsdFx, fxAsOf } from '../lib/fx';

const LICENSE_STYLE: Record<string, { label: string; cls: string }> = {
  public_domain: { label: 'PUBLIC DOMAIN', cls: 'chip-green' },
  api: { label: 'API + LICENSE', cls: 'chip-cyan' },
  license_gated: { label: 'LICENSE-GATED', cls: 'chip-gold' },
  fee: { label: 'FEE', cls: 'chip-red' },
};
const STATUS_DOT: Record<string, string> = { wired: '#3ddc97', portal: '#59d5f0', 'bot-walled': '#f2c14e', unverifiable: '#ff5a5a', gated: '#8a8fa3', queued: '#f2c14e' };
const STATUS_LABEL: Record<string, string> = { wired: 'WIRED LIVE', portal: 'PORTAL · 200 OK', 'bot-walled': 'BOT-WALLED', unverifiable: 'UNVERIFIABLE', gated: 'GATED', queued: 'QUEUED' };
const AUDIT = 'Audit 2026-11-26';

function RegistryTable({ pack }: { pack: CountryPack }) {
  const glPack = COUNTRY_PACKS.find(p => p.code === 'GL');
  const rows = [...pack.regulators, ...(glPack ? glPack.regulators.map(r => ({ ...r, name: `GL · ${r.name}` })) : [])];
  return (
    <section className="panel overflow-hidden">
      <div className="flex items-center justify-between px-5 pt-4 pb-2 flex-wrap gap-2">
        <div>
          <div className="mono text-[9px] tracking-[0.3em] text-[var(--gold)] flex items-center gap-2"><BookLock size={11} />THE BLACK BOOK</div>
          <h2 className="font-display text-lg mt-1">{pack.flag} {pack.name} — regulator registry</h2>
        </div>
        <span className="mono text-[9px] text-[var(--dim)]">{rows.length} FEEDS · EVERY URL {AUDIT.toUpperCase()} · RE-VERIFY AT SOURCE</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[11px]">
          <thead>
            <tr className="border-y border-[var(--line)] text-[var(--dim)] mono text-[8px] tracking-[0.2em]">
              <th className="px-5 py-2 font-medium">FEED</th><th className="px-3 py-2 font-medium">PILLAR</th><th className="px-3 py-2 font-medium">CADENCE</th><th className="px-3 py-2 font-medium">LICENSE</th><th className="px-3 py-2 font-medium">STATUS</th><th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {rows.map((r, i) => (
              <Fragment key={i}>
                <tr className="hover:bg-[var(--panel2)] transition-colors">
                  <td className="px-5 py-2.5 text-[var(--ink)] max-w-[300px]">{r.name}</td>
                  <td className="px-3 py-2.5 mono text-[9px] text-[var(--dim)] uppercase">{r.pillar}</td>
                  <td className="px-3 py-2.5 mono text-[9px] text-[var(--dim)] uppercase">{r.cadence}</td>
                  <td className="px-3 py-2.5"><span className={cx('chip', LICENSE_STYLE[r.license]?.cls ?? 'chip-cyan')}>{LICENSE_STYLE[r.license]?.label ?? r.license}</span></td>
                  <td className="px-3 py-2.5"><span className="flex items-center gap-1.5 mono text-[9px] uppercase" style={{ color: STATUS_DOT[r.status] }}><span className="dot" style={{ background: STATUS_DOT[r.status] }} />{STATUS_LABEL[r.status] ?? r.status}</span></td>
                  <td className="px-3 py-2.5 text-right">
                    <a href={r.url} target="_blank" rel="noreferrer" title={`Portal: ${r.url}`} aria-label={`Open ${r.name} portal`} className="inline-flex p-1.5 rounded-lg text-[var(--dim)] hover:text-[var(--cyan)]"><ExternalLink size={13} /></a>
                    {r.wireUrl !== undefined && <a href={r.wireUrl} target="_blank" rel="noreferrer" title={`Wired feed: ${r.wireUrl}`} aria-label={`Open ${r.name} machine feed`} className="inline-flex p-1.5 rounded-lg text-[var(--dim)] hover:text-[var(--green)]"><Code2 size={13} /></a>}
                  </td>
                </tr>
                {r.note !== undefined && <tr className="bg-[rgba(255,255,255,0.015)]"><td colSpan={6} className="px-5 pb-2 -mt-1 mono text-[8px] text-[var(--dim)] leading-relaxed">└ {r.note}</td></tr>}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-5 py-3 border-t border-[var(--line)] flex flex-wrap gap-x-6 gap-y-1.5 mono text-[8px] text-[var(--dim)]">
        <span>◦ audit: 9 wired live (openFDA · CPSC · NWS · NYPD · FSA · Find Case Law · ECCC · police.uk ×2 · WHO)</span>
        <span>◦ portal = 200 OK, not embedded · bot-walled = 403 to scripts, fine in browsers · unverifiable = no route from build network</span>
        <span>◦ 2026-11-29 re-audit (67 URLs): CAA — UK261 denied boarding now <span className="text-[#ff8a8a]">HTTP 502 · DEAD</span>; CTA APPR + TGA unreachable from build network (000) — flags raised, sources still valid in-browser</span>
        <span>◦ full logs: reports/link-audit-2026-11-29.md (latest) · reports/link-audit-2026-11-26.md · re-run: scripts/verify_links.py</span>
      </div>
    </section>
  );
}

const CHECK = ({ ok }: { ok: boolean }) => ok
  ? <CheckCircle2 size={13} className="text-[var(--green)] shrink-0 mt-0.5" aria-label="done" />
  : <Circle size={13} className="text-[var(--dim)] shrink-0 mt-0.5" aria-label="not done yet" />;

function Pricing({ pack }: { pack: CountryPack }) {
  const configured = isBillingConfigured();
  const plan = getPlan();
  const supaLive = isSupabaseConfigured();
  const monthlyOk = BILLING.monthlyLink.startsWith('https://buy.stripe.com/');
  const annualOk = BILLING.annualLink.startsWith('https://buy.stripe.com/');
  const portalOk = BILLING.portalLink.startsWith('https://');
  const [verified, setVerified] = useState(false);
  const [ngnFx, setNgnFx] = useState<{ rate: number; fetchedAt: number } | null>(null);
  useEffect(() => {
    let cancelled = false;
    void getUsdFx('NGN').then(fx => { if (!cancelled && fx !== null) setNgnFx({ rate: fx.rate, fetchedAt: fx.fetchedAt }); });
    return () => { cancelled = true; };
  }, []);
  useEffect(() => {
    if (!supaLive) return;
    let cancelled = false;
    void getCurrentUser().then(u => {
      if (!u) return;
      void fetchServerPlan().then(p => { if (!cancelled && p === 'household') setVerified(true); });
    }).catch(() => { /* cannot confirm — stay free */ });
    return () => { cancelled = true; };
  }, [supaLive]);
  return (
    <section>
      <div className="flex items-end justify-between flex-wrap gap-2 mb-3">
        <div>
          <div className="mono text-[9px] tracking-[0.3em] text-[var(--dim)] flex items-center gap-2"><BadgeDollarSign size={11} />FLAT — NEVER A PERCENTAGE FINDER’S FEE</div>
          <h3 className="font-display text-lg mt-1">{plan === 'household' ? 'Premium — verified on this device. Thank you.' : 'Premium — one flat price, seat-anchored'}</h3>
        </div>
        <span className="mono text-[8px] text-[var(--dim)]">PRICED IN USD · FLAT{plan === 'household' ? ` · ${verified ? 'VERIFIED BY BILLING' : 'VERIFIED EARLIER · CACHED ON THIS DEVICE'}` : ''}</span>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="glow-card p-5 flex flex-col">
          <div className="mono text-[10px] tracking-[0.25em] text-[var(--dim)]">THE FREE LAW — FOREVER</div>
          <div className="mt-2 font-display text-4xl text-[var(--ink)]">$0</div>
          <ul className="mt-3 space-y-1.5 text-[11.5px] text-[#c9cddb] flex-1">
            <li><span className="text-[var(--green)]">✓</span> Every statute engine — baggage, deposit, wages, settlements</li>
            <li><span className="text-[var(--green)]">✓</span> Every live wire + letter pack + print/PDF</li>
            <li><span className="text-[var(--green)]">✓</span> Pantry, case file, evidence photos — on-device</li>
            <li><span className="text-[var(--green)]">✓</span> Clockwatch — up to {5} open clocks</li>
          </ul>
          <p className="mono text-[8px] text-[var(--dim)] mt-3">Law is never paywalled. Statute engines don’t take subscriptions; neither do we.</p>
        </div>
        <div className="glow-card card-hover p-5 flex flex-col border-beam relative">
          <span className="absolute top-3 right-3 chip chip-gold"><Sparkles size={10} />FOUNDING PRICE</span>
          <div className="mono text-[10px] tracking-[0.25em] text-[var(--gold)]">PREMIUM — $8.88/MO · $88.80/YR (2 MONTHS FREE)</div>
          <div className="mt-2 flex items-end gap-2"><span className="font-display text-4xl text-[var(--ink)]">$8.88</span><span className="mono text-[10px] text-[var(--dim)] mb-1.5">/seat/mo</span><span className="mono text-[9px] text-[var(--cyan)] mb-1.5">or $88.80/yr — 2 months free</span></div>
          {pack.ppp !== null && (
            <p className="mono text-[8px] text-[var(--cyan)] mt-1.5 leading-relaxed">≈ {new Intl.NumberFormat(typeof navigator !== 'undefined' ? navigator.language : 'en-US', { style: 'currency', currency: pack.currency, maximumFractionDigits: pack.ppp < 10 ? 2 : 0 }).format(8.88 * pack.ppp)}/mo · {new Intl.NumberFormat(typeof navigator !== 'undefined' ? navigator.language : 'en-US', { style: 'currency', currency: pack.currency, maximumFractionDigits: pack.ppp < 10 ? 2 : 0 }).format(88.80 * pack.ppp)}/yr at purchasing-power parity (World Bank ICP; US = 1.000) — what this feels like to a local wage. Actual charge = whatever the Stripe page shows, settled in your bank’s currency. No VPN detector exists here or anywhere honest — the reference line is informational only.</p>
          )}
          <p className="mono text-[7.5px] text-[var(--dim)] mt-1 leading-relaxed">
            USD-pegged — the naira does not move our prices. Reference market · Nigeria, as of 2026-11-29: NFEM ₦1,367.45/USD (Fri 27 Nov close; NFEM closed Sunday) · parallel ≈ ₦1,445–1,460 · mid-market ≈ ₦1,356.86 · 52-week range ₦1,317.12–1,461.04.{' '}
            {ngnFx !== null
              ? <>Refreshed mid-market ({fxAsOf(ngnFx.fetchedAt)}): 1 USD = ₦{ngnFx.rate.toLocaleString('en-NG', { maximumFractionDigits: 2 })} → $8.88 ≈ ₦{(8.88 * ngnFx.rate).toLocaleString('en-NG', { maximumFractionDigits: 0 })}/mo · $88.80 ≈ ₦{(88.80 * ngnFx.rate).toLocaleString('en-NG', { maximumFractionDigits: 0 })}/yr — mid-market, not the NFEM fix.</>
              : <>Live refresh unavailable (offline?) — dated figures above only; re-check before you file: the naira moves.</>}{' '}
            Source: open.er-api.com (daily). Your bank settles at its own rate — whatever the Stripe checkout shows governs.
          </p>
          <ul className="mt-3 space-y-1.5 text-[11.5px] text-[#c9cddb] flex-1">
            <li><span className="text-[var(--green)]">✓</span> Unlimited Clockwatch + the Docket streak stays yours</li>
            <li><span className="text-[var(--green)]">✓</span> Unlimited Clockwatch deadlines</li>
            <li><span className="text-[var(--green)]">✓</span> Founding price locked for life</li>
            <li><span className="text-[var(--green)]">✓</span> Funds the free law part for everyone</li>
          </ul>
          {configured ? (
            <div className="mt-4 space-y-2">
              <a href={BILLING.monthlyLink} target="_blank" rel="noreferrer" className="block w-full text-center rounded-xl bg-[var(--gold)] text-black font-bold py-2.5 mono text-[10px] tracking-[0.2em] uppercase hover:bg-[var(--gold2)] transition-colors">Subscribe — $8.88/mo</a>
              <a href={BILLING.annualLink} target="_blank" rel="noreferrer" className="block w-full text-center rounded-xl border border-[var(--gold)] text-[var(--gold)] py-2 mono text-[9px] tracking-[0.2em] uppercase hover:bg-[rgba(242,193,78,0.1)] transition-colors">Subscribe — $88.80/yr</a>
              {BILLING.portalLink && <a href={BILLING.portalLink} target="_blank" rel="noreferrer" className="block text-center mono text-[8px] text-[var(--dim)] hover:text-[var(--ink)] underline underline-offset-2 transition-colors">Manage or cancel (Stripe portal)</a>}
            </div>
          ) : (
            <p className="mono text-[8px] text-[var(--dim)] mt-4 border border-dashed border-[var(--line2)] rounded-xl px-3 py-2.5 leading-relaxed">NOT CHARGING YET — THIS BUILD HAS NO STRIPE LINKS. WHEN BILLING OPENS: one announcement, a 30-day free trial, cancel in one tap via the Stripe portal, and founding pricing locked forever. Watch the repo for the launch.</p>
          )}
          <p className="mono text-[7.5px] text-[var(--dim)] mt-2 opacity-80">Entitlement activates only when your account confirms checkout (magic link → claim-plan → Stripe). This build never self-activates: no link, no sign-in, no unlock — on any device. Your vault contents, photos included, never leave as readable data.</p>
        </div>
      </div>

      {/* Team & Org — seats done honestly: 12 seats + the owner; Org fixes 24. Flat, published, founding-locked. */}
      <div className="mt-4 rounded-xl border border-[var(--line2)] p-4 space-y-2">
        <div className="mono text-[9px] tracking-[0.3em] text-[var(--dim)]">TEAMS & ORGANIZATIONS — THE MATHS, PRINTED</div>
        <div className="grid sm:grid-cols-2 gap-3 text-[11px] text-[#c9cddb]">
          <div className="rounded-lg border border-[var(--line)] p-3">
            <div className="flex items-center justify-between gap-2"><span className="font-display text-[var(--ink)]">Team — 12 seats + owner (13)</span><span className="mono text-[9px] text-[var(--gold)]">{BILLING.teamMonthlyTotal}/MO · {BILLING.teamAnnualPrice}/YR*</span></div>
            <p className="mono text-[8px] text-[var(--dim)] mt-1.5">Tenant unions · legal-aid clinics · worker councils. {BILLING.teamSeatMath}.</p>
            {isTeamConfigured()
              ? <div className="mt-2 space-y-1.5">{BILLING.teamMonthlyLink && <a href={BILLING.teamMonthlyLink} target="_blank" rel="noreferrer" className="block text-center rounded-lg bg-[var(--gold)] text-black font-bold py-1.5 mono text-[9px] tracking-[0.2em] uppercase">Team — {BILLING.teamMonthlyTotal}/mo</a>}{BILLING.teamAnnualLink && <a href={BILLING.teamAnnualLink} target="_blank" rel="noreferrer" className="block text-center rounded-lg border border-[var(--gold)] text-[var(--gold)] py-1.5 mono text-[9px] tracking-[0.2em] uppercase">Team — {BILLING.teamAnnualPrice}/yr</a>}</div>
              : <p className="mono text-[8px] text-[var(--dim)] mt-2 border border-dashed border-[var(--line2)] rounded-lg px-2 py-1.5">NOT LIVE YET — placeholder price pending owner sign-off — flat band, contact us. Inquiries: {BILLING.orgContact}.</p>}
          </div>
          <div className="rounded-lg border border-[var(--line)] p-3">
            <div className="flex items-center justify-between gap-2"><span className="font-display text-[var(--ink)]">Org — 24 seats, ×3 rate</span><span className="mono text-[9px] text-[var(--gold)]">{BILLING.orgMonthlyTotal}/MO · {BILLING.orgAnnualPrice}/YR*</span></div>
            <p className="mono text-[8px] text-[var(--dim)] mt-1.5">Consumer offices · national councils · grant-funded bodies. {BILLING.orgSeatMath}.</p>
            {isOrgConfigured()
              ? <a href={BILLING.orgAnnualLink} target="_blank" rel="noreferrer" className="block text-center rounded-lg bg-[var(--gold)] text-black font-bold py-1.5 mono text-[9px] tracking-[0.2em] uppercase mt-2">Org — {BILLING.orgAnnualPrice}/yr</a>
              : <p className="mono text-[8px] text-[var(--dim)] mt-2 border border-dashed border-[var(--line2)] rounded-lg px-2 py-1.5">NOT LIVE YET — proposed founding band. Custom market ports = flat Enterprise. {BILLING.orgContact}.</p>}
          </div>
        </div>
        <p className="mono text-[7.5px] text-[var(--dim)] opacity-80">One entitlement (Clockwatch unlimited) for the purchasing account — seats are flat and unmetered; there is no seat tracking anywhere in this codebase. Seat-anchored at $8.88; org multiplier ×3 (internal doctrine). {BILLING.orgCustomNote}</p>
      </div>

      <details className="mt-4 rounded-xl border border-[var(--line2)] bg-[var(--panel)] group">
        <summary className="cursor-pointer list-none flex items-center justify-between gap-3 px-4 py-3 text-[11px] text-[var(--ink)] hover:bg-[var(--panel2)] rounded-xl">
          <span className="mono text-[8px] tracking-[0.25em] uppercase text-[var(--gold)]">{configured && supaLive ? 'Billing is wired — how it works' : 'Activating billing — the exact checklist'}</span>
          <ChevronDown size={14} className="text-[var(--dim)] transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="px-4 pb-4 pt-1 border-t border-[var(--line)] text-[11px] text-[#c9cddb] leading-relaxed space-y-2">
          <ol className="space-y-2 list-none">
            <li className="flex items-start gap-2"><CHECK ok={monthlyOk && annualOk} /><span><strong>1 — Stripe checkout.</strong> Products: “Petty Premium — Monthly” $8.88 + “Petty Premium — Annual” $88.80 (2 months free). Team/Org live only when their links are pasted. One <em>Payment Link</em> each; both links’ success redirect must be <code className="mono text-[9px] text-[var(--cyan)] break-all">https://&lt;your-domain&gt;/?billing=household&amp;session_id={'{CHECKOUT_SESSION_ID}'}</code>.</span></li>
            <li className="flex items-start gap-2"><CHECK ok={portalOk} /><span><strong>2 — Self-serve cancel.</strong> Stripe Customer Portal enabled; paste its login URL into <code className="mono text-[9px] text-[var(--cyan)]">portalLink</code> so billing management needs no email to us.</span></li>
            <li className="flex items-start gap-2"><CHECK ok={configured} /><span><strong>3 — Paste into <code className="mono text-[9px] text-[var(--cyan)]">src/config/billing.ts</code>.</strong> monthlyLink / annualLink / portalLink. Until then: no charge, no dead buttons — this panel.</span></li>
            <li className="flex items-start gap-2"><CHECK ok={supaLive} /><span><strong>4 — Accounts (optional).</strong> Supabase project + <code className="mono text-[9px] text-[var(--cyan)]">VITE_SUPABASE_URL</code> / <code className="mono text-[9px] text-[var(--cyan)]">VITE_SUPABASE_ANON_KEY</code> in the host environment. Magic-link sign-in appears in the navbar only when live.</span></li>
            <li className="flex items-start gap-2"><CHECK ok={false} /><span><strong>5 — Verified plans.</strong> <code className="mono text-[9px] text-[var(--cyan)]">supabase functions deploy claim-plan stripe-webhook</code> · secrets: STRIPE_SECRET_KEY (claim-plan), STRIPE_WEBHOOK_SECRET (webhook), SUPABASE_SERVICE_ROLE_KEY for both · webhook URL in Stripe → Developers → Webhooks → <code className="mono text-[9px] text-[var(--cyan)]">…/stripe-webhook</code> with event <code className="mono text-[9px] text-[var(--cyan)]">customer.subscription.*</code>. After checkout, the app auto-claims the plan against the signed-in account — no support tickets.</span></li>
          </ol>
          <p className="mono text-[8px] text-[var(--dim)] leading-relaxed">The law, the statute engines and the letters never sit behind any of this. The rate itself lives in Stripe; the copy tells the truth about what is charged.</p>
        </div>
      </details>
    </section>
  );
}


function PrivacyTelemetry() {
  const [enabled, setEnabled] = useState(isTelemetryEnabled());
  const [, force] = useState(0);
  const status = telemetryStatus();
  const pending = readCounters();
  const totalPending = Object.values(pending.counters).reduce((a, b) => a + b, 0);
  return (
    <section className="rounded-xl border border-[var(--line2)] p-4 space-y-2">
      <div className="mono text-[9px] tracking-[0.3em] text-[var(--dim)] flex items-center gap-2"><ShieldCheck size={11} className="text-[var(--green)]" />PRIVACY &amp; TELEMETRY — OWNER-REQUESTED, STILL YOUR CALL</div>
      <p className="text-[11px] text-[#c9cddb] leading-relaxed">Petty ships with <strong>zero telemetry by default</strong>. This toggle exists because building better software needs some signal — here is exactly what it can ever send:</p>
      <div className="grid sm:grid-cols-2 gap-2 text-[10px]">
        <div className="rounded-lg border border-[var(--line)] p-2.5">
          <div className="mono text-[8px] tracking-[0.25em] text-[var(--green)] mb-1">WHAT IT COUNTS (and all it can count)</div>
          <ul className="list-disc pl-4 space-y-0.5 text-[var(--dim)]">
            <li>Day + event name + count. That is the whole schema.</li>
            <li>Whitelisted events: {TELEMETRY_EVENTS.join(' · ')}</li>
            <li>Aggregated per day — never per user, never per device-id.</li>
          </ul>
          <p className="mono text-[7px] text-[var(--dim)] mt-1.5 leading-snug">ALSO ON-DEVICE, separate from counters: the Daily Brief re-weights toward lanes you tap; The Drill ramps difficulty on your recent answers. Local weighting only — never content, never transmitted, erased by clearing site data.</p>
        </div>
        <div className="rounded-lg border border-[var(--line)] p-2.5">
          <div className="mono text-[8px] tracking-[0.25em] text-[#ff8a8a] mb-1">WHAT IT NEVER COLLECTS</div>
          <ul className="list-disc pl-4 space-y-0.5 text-[var(--dim)]">
            <li>Titles, letters, photos, amounts, clock values, locations, keystrokes, emails, URLs.</li>
            <li>No identity, no fingerprint, no cross-site anything.</li>
            <li>Clearing site data erases the counters.</li>
          </ul>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <button role="switch" aria-checked={enabled} onClick={() => { const next = !enabled; setTelemetryEnabled(next); setEnabled(next); force(c => c + 1); }}
          className={cx('rounded-full border px-4 py-1.5 mono text-[9px] tracking-[0.2em] uppercase transition-colors', enabled ? 'border-[var(--green)] text-[var(--green)]' : 'border-[var(--line2)] text-[var(--dim)] hover:text-[var(--ink)]')}>
          {enabled ? 'On — counters counted locally, sent only to a sink you control' : 'Off — nothing leaves this device (default)'}
        </button>
        <span className="mono text-[8px] text-[var(--dim)]">{enabled ? (status.sinkConfigured ? (status.lastSent ? `last sent ${status.lastSent}` : 'sink configured — nothing sent yet') : 'no sink configured — counters stay on this device, full stop') : `${totalPending} count${totalPending === 1 ? '' : 's'} sitting on this device`}</span>
      </div>
      <p className="mono text-[7px] text-[var(--dim)] opacity-80">Where it goes when live: a counts-only table in your own Supabase project (migration 0004, no ids or content, service-role auditable). Ships behind this switch; the repo stays citation-or-silence and local-first. Richer analytics would violate Petty’s doctrine — we don’t do it.</p>
    </section>
  );
}

function PassItOn() {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const go = () => {
    const url = typeof window !== 'undefined' ? window.location.origin : '';
    const text = `Petty — the complaint desk that answers to the citizen, not the counter. Free to use: ${url}`;
    const done = (ok: boolean) => { setState(ok ? 'copied' : 'failed'); window.setTimeout(() => { setState('idle'); }, 2400); };
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      navigator.share({ title: 'Petty', text, url }).then(() => { done(true); }, () => { void copyFallback(text, done); });
      return;
    }
    void copyFallback(text, done);
  };
  const copyFallback = async (text: string, done: (ok: boolean) => void) => {
    try { await navigator.clipboard.writeText(text); done(true); } catch { done(false); }
  };
  return (
    <section className="panel p-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <div className="mono text-[9px] tracking-[0.3em] text-[var(--dim)] flex items-center gap-2">PASS IT ON</div>
          <h2 className="font-display text-base mt-0.5">The whole flywheel is one forwarded link.</h2>
        </div>
        <button onClick={go} className="rounded-xl border border-[var(--gold)] text-[var(--gold)] px-4 py-2 mono text-[9px] tracking-[0.2em] uppercase hover:bg-[rgba(242,193,78,0.08)]">
          {state === 'copied' ? 'Link copied' : state === 'failed' ? 'Copy blocked — try again' : 'Share this desk'}
        </button>
      </div>
      <p className="mono text-[8px] text-[var(--dim)] mt-2 leading-relaxed">No referral currency, no tracking code, no kickback for us. If Petty got you paid, hand it to one person who needs it — that is the entire growth engine, grown out loud.</p>
    </section>
  );
}

export default function VaultView({ pack }: { pack: CountryPack }) {
  return (
    <div className="h-full overflow-y-auto pb-20 md:pb-6">
      <div className="p-3 sm:p-5 space-y-5">
        <RegistryTable pack={pack} />
        <TariffWatch />
        <Pricing pack={pack} />
        <QuietPings />
        <GiftPanel />
        <ReferralPanel />
        <PassItOn />
        <PrivacyTelemetry />
        <div className="flex flex-wrap gap-x-5 gap-y-1.5 mono text-[8px] text-[var(--dim)] border-t border-[var(--line)] pt-4">
          <span className="flex items-center gap-1"><ShieldCheck size={10} className="text-[var(--green)]" />citation-or-silence</span>
          <span>◦ K-anonymity ≥25 stops/cell</span>
          <span>◦ no live audio — recorded transmissions only</span>
          <span>◦ ZDR-preferred providers; public text only to free models</span>
          <span>◦ no percentage finder’s fees</span>
          <span>◦ open government data, attributed</span>
        </div>
      </div>
    </div>
  );
}
