import { Fragment, useEffect, useState } from 'react';
import { BookLock, ExternalLink, ShieldCheck, BadgeDollarSign, Sparkles, Code2, CheckCircle2, Circle, ChevronDown } from 'lucide-react';
import { COUNTRY_PACKS } from '../data/packs';
import { BILLING, isBillingConfigured, isTeamConfigured, isOrgConfigured, getPlan } from '../config/billing';
import { isSupabaseConfigured, getCurrentUser, fetchServerPlan } from '../lib/supabase';
import type { CountryPack } from '../data/packs';
import { cx } from '../lib/ui';
import TariffWatch from './TariffWatch';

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
        <span>◦ dead links found + fixed 2026-11-26: weather.gov/cap · BOM warnings · bona-vacantia · uscourts UCF · treasuryhunt · BoC · CAA · police.uk stops</span>
        <span>◦ full log: reports/link-audit-2026-11-26.md — re-run: scripts/verify_links.py</span>
      </div>
    </section>
  );
}

const CHECK = ({ ok }: { ok: boolean }) => ok
  ? <CheckCircle2 size={13} className="text-[var(--green)] shrink-0 mt-0.5" aria-label="done" />
  : <Circle size={13} className="text-[var(--dim)] shrink-0 mt-0.5" aria-label="not done yet" />;

function Pricing() {
  const configured = isBillingConfigured();
  const plan = getPlan();
  const supaLive = isSupabaseConfigured();
  const monthlyOk = BILLING.monthlyLink.startsWith('https://buy.stripe.com/');
  const annualOk = BILLING.annualLink.startsWith('https://buy.stripe.com/');
  const portalOk = BILLING.portalLink.startsWith('https://');
  const [verified, setVerified] = useState(false);
  useEffect(() => {
    if (!supaLive) return;
    let cancelled = false;
    void getCurrentUser().then(u => {
      if (!u) return;
      void fetchServerPlan().then(p => { if (!cancelled && p === 'household') setVerified(true); });
    }).catch(() => { /* stay honor-system */ });
    return () => { cancelled = true; };
  }, [supaLive]);
  return (
    <section>
      <div className="flex items-end justify-between flex-wrap gap-2 mb-3">
        <div>
          <div className="mono text-[9px] tracking-[0.3em] text-[var(--dim)] flex items-center gap-2"><BadgeDollarSign size={11} />FLAT — NEVER A PERCENTAGE FINDER’S FEE</div>
          <h3 className="font-display text-lg mt-1">{plan === 'household' ? 'The Household — you are on it. Thank you.' : 'The Household — one flat price, six seats'}</h3>
        </div>
        <span className="mono text-[8px] text-[var(--dim)]">PRICED IN USD · FLAT{plan === 'household' ? ` · ${verified ? 'VERIFIED BY BILLING' : 'HONOUR SYSTEM (THIS DEVICE)'}` : ''}</span>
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
          <div className="mono text-[10px] tracking-[0.25em] text-[var(--gold)]">THE HOUSEHOLD — $9/MO · $79/YR</div>
          <div className="mt-2 flex items-end gap-2"><span className="font-display text-4xl text-[var(--ink)]">$9</span><span className="mono text-[10px] text-[var(--dim)] mb-1.5">/mo</span><span className="mono text-[9px] text-[var(--cyan)] mb-1.5">or $79/yr (save $29)</span></div>
          <ul className="mt-3 space-y-1.5 text-[11.5px] text-[#c9cddb] flex-1">
            <li><span className="text-[var(--green)]">✓</span> 6 seats — your household on one flat plan</li>
            <li><span className="text-[var(--green)]">✓</span> Unlimited Clockwatch deadlines</li>
            <li><span className="text-[var(--green)]">✓</span> Founding price locked for life</li>
            <li><span className="text-[var(--green)]">✓</span> Funds the free law part for everyone</li>
          </ul>
          {configured ? (
            <div className="mt-4 space-y-2">
              <a href={BILLING.monthlyLink} target="_blank" rel="noreferrer" className="block w-full text-center rounded-xl bg-[var(--gold)] text-black font-bold py-2.5 mono text-[10px] tracking-[0.2em] uppercase hover:bg-[var(--gold2)] transition-colors">Subscribe — $9/mo</a>
              <a href={BILLING.annualLink} target="_blank" rel="noreferrer" className="block w-full text-center rounded-xl border border-[var(--gold)] text-[var(--gold)] py-2 mono text-[9px] tracking-[0.2em] uppercase hover:bg-[rgba(242,193,78,0.1)] transition-colors">Subscribe — $79/yr</a>
              {BILLING.portalLink && <a href={BILLING.portalLink} target="_blank" rel="noreferrer" className="block text-center mono text-[8px] text-[var(--dim)] hover:text-[var(--ink)] underline underline-offset-2 transition-colors">Manage or cancel (Stripe portal)</a>}
            </div>
          ) : (
            <p className="mono text-[8px] text-[var(--dim)] mt-4 border border-dashed border-[var(--line2)] rounded-xl px-3 py-2.5 leading-relaxed">NOT CHARGING YET — THIS BUILD HAS NO STRIPE LINKS. WHEN BILLING OPENS: one announcement, a 30-day free trial, cancel in one tap via the Stripe portal, and founding pricing locked forever. Watch the repo for the launch.</p>
          )}
          <p className="mono text-[7.5px] text-[var(--dim)] mt-2 opacity-80">Entitlement is honor-system: this build records your subscription on-device by default. With the optional account (magic link) + billing links below, the plan is verified server-side after checkout — your vault contents, photos included, never leave as readable data.</p>
        </div>
      </div>

      {/* Org bands — Cloudflare model: same flat math, more seats, for institutions. Dormant until owner supplies links + signs off on prices. */}
      <div className="mt-4 rounded-xl border border-[var(--line2)] p-4 space-y-2">
        <div className="mono text-[9px] tracking-[0.3em] text-[var(--dim)]">FOR ORGANIZATIONS — SAME FLAT MATH, MORE SEATS</div>
        <div className="grid sm:grid-cols-2 gap-3 text-[11px] text-[#c9cddb]">
          <div className="rounded-lg border border-[var(--line)] p-3">
            <div className="flex items-center justify-between gap-2"><span className="font-display text-[var(--ink)]">Team — {BILLING.teamSeats} seats</span><span className="mono text-[9px] text-[var(--gold)]">{BILLING.teamMonthlyPrice}/MO · {BILLING.teamAnnualPrice}/YR*</span></div>
            <p className="mono text-[8px] text-[var(--dim)] mt-1.5">Tenant unions · legal-aid clinics · unions · consumer councils. Priority replies on audit refreshes, no SLA.</p>
            {isTeamConfigured()
              ? <div className="mt-2 space-y-1.5">{BILLING.teamMonthlyLink && <a href={BILLING.teamMonthlyLink} target="_blank" rel="noreferrer" className="block text-center rounded-lg bg-[var(--gold)] text-black font-bold py-1.5 mono text-[9px] tracking-[0.2em] uppercase">Team — {BILLING.teamMonthlyPrice}/mo</a>}{BILLING.teamAnnualLink && <a href={BILLING.teamAnnualLink} target="_blank" rel="noreferrer" className="block text-center rounded-lg border border-[var(--gold)] text-[var(--gold)] py-1.5 mono text-[9px] tracking-[0.2em] uppercase">Team — {BILLING.teamAnnualPrice}/yr</a>}</div>
              : <p className="mono text-[8px] text-[var(--dim)] mt-2 border border-dashed border-[var(--line2)] rounded-lg px-2 py-1.5">NOT LIVE YET — price is a proposed founding band ({'*'}editable in src/config/billing.ts + docs/MONETIZATION.md). Inquiries below.</p>}
          </div>
          <div className="rounded-lg border border-[var(--line)] p-3">
            <div className="flex items-center justify-between gap-2"><span className="font-display text-[var(--ink)]">Org — {BILLING.orgSeats} seats</span><span className="mono text-[9px] text-[var(--gold)]">{BILLING.orgAnnualPrice}/YR, FLAT*</span></div>
            <p className="mono text-[8px] text-[var(--dim)] mt-1.5">Consumer offices (state/province) · national councils · grant-funded bodies. Annual link-audit refresh commission can be included — owner's call.</p>
            {isOrgConfigured()
              ? <a href={BILLING.orgAnnualLink} target="_blank" rel="noreferrer" className="block text-center rounded-lg bg-[var(--gold)] text-black font-bold py-1.5 mono text-[9px] tracking-[0.2em] uppercase mt-2">Org — {BILLING.orgAnnualPrice}/yr</a>
              : <p className="mono text-[8px] text-[var(--dim)] mt-2 border border-dashed border-[var(--line2)] rounded-lg px-2 py-1.5">NOT LIVE YET — proposed founding band ({'*'}see docs/MONETIZATION.md). Custom ports (a market pack for your region) are flat Enterprise work — {BILLING.orgContact}.</p>}
          </div>
        </div>
        <p className="mono text-[7.5px] text-[var(--dim)] opacity-80">Same entitlement (Clockwatch unlimited on-device); seats are honor-system — no metering, ever. The law is never gated. <span className="text-[var(--ink)]">Powered by Petty</span> attribution (docs/MONETIZATION.md) is voluntary and free.</p>
      </div>

      <details className="mt-4 rounded-xl border border-[var(--line2)] bg-[var(--panel)] group">
        <summary className="cursor-pointer list-none flex items-center justify-between gap-3 px-4 py-3 text-[11px] text-[var(--ink)] hover:bg-[var(--panel2)] rounded-xl">
          <span className="mono text-[8px] tracking-[0.25em] uppercase text-[var(--gold)]">{configured && supaLive ? 'Billing is wired — how it works' : 'Activating billing — the exact checklist'}</span>
          <ChevronDown size={14} className="text-[var(--dim)] transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="px-4 pb-4 pt-1 border-t border-[var(--line)] text-[11px] text-[#c9cddb] leading-relaxed space-y-2">
          <ol className="space-y-2 list-none">
            <li className="flex items-start gap-2"><CHECK ok={monthlyOk && annualOk} /><span><strong>1 — Stripe checkout.</strong> Two Products: “Petty Household — Monthly” $9 recurring and “Petty Household — Annual” $79 recurring. One <em>Payment Link</em> each; both links’ success redirect must be <code className="mono text-[9px] text-[var(--cyan)] break-all">https://&lt;your-domain&gt;/?billing=household&amp;session_id={'{CHECKOUT_SESSION_ID}'}</code>.</span></li>
            <li className="flex items-start gap-2"><CHECK ok={portalOk} /><span><strong>2 — Self-serve cancel.</strong> Stripe Customer Portal enabled; paste its login URL into <code className="mono text-[9px] text-[var(--cyan)]">portalLink</code> so billing management needs no email to us.</span></li>
            <li className="flex items-start gap-2"><CHECK ok={configured} /><span><strong>3 — Paste into <code className="mono text-[9px] text-[var(--cyan)]">src/config/billing.ts</code>.</strong> monthlyLink / annualLink / portalLink. Until then: no charge, no dead buttons — this panel.</span></li>
            <li className="flex items-start gap-2"><CHECK ok={supaLive} /><span><strong>4 — Accounts (optional).</strong> Supabase project + <code className="mono text-[9px] text-[var(--cyan)]">VITE_SUPABASE_URL</code> / <code className="mono text-[9px] text-[var(--cyan)]">VITE_SUPABASE_ANON_KEY</code> in the host environment. Magic-link sign-in appears in the navbar only when live.</span></li>
            <li className="flex items-start gap-2"><CHECK ok={false} /><span><strong>5 — Verified plans.</strong> <code className="mono text-[9px] text-[var(--cyan)]">supabase functions deploy claim-plan stripe-webhook</code> · secrets: STRIPE_SECRET_KEY (claim-plan), STRIPE_WEBHOOK_SECRET (webhook), SUPABASE_SERVICE_ROLE_KEY for both · webhook URL in Stripe → Developers → Webhooks → <code className="mono text-[9px] text-[var(--cyan)]">…/stripe-webhook</code> with event <code className="mono text-[9px] text-[var(--cyan)]">customer.subscription.*</code>. After checkout, the app auto-claims the plan against the signed-in account — no support tickets.</span></li>
          </ol>
          <p className="mono text-[8px] text-[var(--dim)] leading-relaxed">The law, the statute engines and the letters never sit behind any of this. Founding price ($9/$79) is honored by copy; the rate itself lives in Stripe.</p>
        </div>
      </details>
    </section>
  );
}

export default function VaultView({ pack }: { pack: CountryPack }) {
  return (
    <div className="h-full overflow-y-auto pb-20 md:pb-6">
      <div className="p-3 sm:p-5 space-y-5">
        <RegistryTable pack={pack} />
        <TariffWatch />
        <Pricing />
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
