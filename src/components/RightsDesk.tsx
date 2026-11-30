/* Petty — Worldwide Rights desk: pick where you live, pick what went wrong → your ladder.
 * Ordered routes (business → sub-national → federal → court), each with:
 *  - a verification badge (documented / portal-only / partial / unverified), dated
 *  - an auto-loaded complaint letter (Petty cites a law ONLY where verified)
 *  - guided portal steps where a portal exists (PORTAL_GUIDES),
 *    or a researching-state with exactly what is missing.
 * Deterministic, no LLM, works offline once the bundle loads. */
import { useMemo, useState } from 'react';
import {
  Scale, Search, ChevronRight, Globe2, Printer, Download, ClipboardCopy,
  Zap, Landmark, Phone, Plane, UtensilsCrossed, Briefcase, Home, Receipt, Building2, Lock, Wind, Percent, ExternalLink, Camera, Send,
} from 'lucide-react';
import { SectionHeader } from './ui/SectionHeader';
import PhotoEvidence from './PhotoEvidence';
import { cx, downloadText } from '../lib/ui';
import { useCaseFile, readStored } from '../lib/caseFile';
import { createMatter } from '../lib/matters';
import { track } from '../lib/telemetry';
import { CheckCircle2 } from 'lucide-react';
import { printDocument } from '../lib/print';
import {
  buildRightsPlan, searchIssues, SUBDIVISIONS, WORLD_FLAT, type RouteStep,
} from '../lib/rightsRoute';
import { ISSUES, type Issue } from '../data/issues';
import type { RightsDomain } from '../data/rights';
import { PORTAL_GUIDES } from '../data/portalGuides';
import { buildComplaintBody, type RightFacts } from '../lib/rightsLetters';

const DOMAIN_META: Record<RightsDomain, { label: string; icon: typeof Zap }> = {
  energy_utilities: { label: 'Power & utilities', icon: Zap },
  banking_financial: { label: 'Banking & money', icon: Landmark },
  telecommunications: { label: 'Phone, internet & TV', icon: Phone },
  transport: { label: 'Flights & trips', icon: Plane },
  food_product_safety: { label: 'Food & products', icon: UtensilsCrossed },
  employment_wages: { label: 'Wages & work', icon: Briefcase },
  housing_tenancy: { label: 'Home & tenancy', icon: Home },
  consumer_contracts: { label: 'Shopping & refunds', icon: Receipt },
  public_services: { label: 'Government services', icon: Building2 },
  data_privacy: { label: 'Data & privacy', icon: Lock },
  environment_noise: { label: 'Noise & pollution', icon: Wind },
  tax_debt: { label: 'Tax & debt', icon: Percent },
};

const LEVEL_LABEL: Record<RouteStep['level'], string> = {
  company: 'THE BUSINESS', supranational: 'SUPRANATIONAL', federal: 'FEDERAL', state: 'STATE',
  provincial: 'PROVINCE / TERRITORY', local: 'LOCAL', court: 'COURT',
};

const statusMeta: Record<RouteStep['status'], { chip: string; label: string }> = {
  documented: { chip: 'chip chip-green', label: 'Documented · verified 2026-11-29' },
  'portal-only': { chip: 'chip chip-cyan', label: 'Portal live · details unverified' },
  partial: { chip: 'chip chip-gold', label: 'Partial — see notes' },
  unverified: { chip: 'chip chip-red', label: 'UNVERIFIED — channel still listed' },
};

export default function RightsDesk() {
  const [market, setMarket] = useState('NG');
  const [division, setDivision] = useState('');
  const [query, setQuery] = useState('');
  const [issueId, setIssueId] = useState<string | null>(null);
  const [openGuide, setOpenGuide] = useState<string | null>(null);
  const { set: setCaseFile, c: caseFile } = useCaseFile();
  /* One shared narrative (scanner → pantry → desk): seed from the case file, write back on edit. */
  const [facts, setFacts] = useState<Omit<RightFacts, 'market' | 'division'>>(() => {
    const c = readStored();
    return { business: c.business, date: c.date, what: c.what, amount: '', outcome: '', name: '' };
  });
  const setF = (patch: Partial<Omit<RightFacts, 'market' | 'division'>>) => {
    setFacts(prev => ({ ...prev, ...patch }));
    if (patch.business !== undefined) setCaseFile('business', patch.business);
    if (patch.date !== undefined) setCaseFile('date', patch.date);
    if (patch.what !== undefined) setCaseFile('what', patch.what);
  };
  const [copied, setCopied] = useState(false);
  const [trackedId, setTrackedId] = useState<string | null>(null);

  const subdivisions = SUBDIVISIONS[market] ?? null;
  const matches = useMemo(() => (query.trim() ? searchIssues(query) : ISSUES), [query]);
  const groups = useMemo(() => {
    const g = new Map<RightsDomain, Issue[]>();
    for (const i of matches) {
      const arr = g.get(i.domain) ?? [];
      arr.push(i);
      g.set(i.domain, arr);
    }
    return [...g.entries()];
  }, [matches]);

  const plan = useMemo(() => (issueId ? buildRightsPlan(market, issueId, division || null) : null), [market, issueId, division]);
  const selectedIssue = issueId ? ISSUES.find(i => i.id === issueId) ?? null : null;

  const fullFacts: RightFacts = { ...facts, market, division: division || undefined };
  const letterText = selectedIssue ? buildComplaintBody(selectedIssue, fullFacts, 'business') : '';
  const regulatorLetterText = selectedIssue ? buildComplaintBody(selectedIssue, fullFacts, 'regulator') : '';

  const copy = (text: string) => {
    void navigator.clipboard.writeText(text).then(() => { setCopied(true); window.setTimeout(() => { setCopied(false); }, 1600); });
  };

  return (
    <section className="panel p-5 space-y-4">
      <SectionHeader
        icon={Scale}
        kicker={`THE COMPLAINT DESK — WORLDWIDE · ${WORLD_FLAT.length} MARKETS · LOCAL NAMES KEPT`}
        title="Complain from here — and we track it to resolution"
        right={<span className="chip chip-cyan"><Globe2 size={10} />CITATION OR SILENCE</span>}
      />

      {/* Step 1 — where are you */}
      <div className="grid sm:grid-cols-2 gap-2.5">
        <div>
          <label className="lbl" htmlFor="rights-market">1 · Country / market</label>
          <select id="rights-market" className="field" value={market} onChange={e => { setMarket(e.target.value); setDivision(''); setTrackedId(null); }}>
            {WORLD_FLAT.map(c => (
              <option key={c.code} value={c.code}>{c.name}{c.status === 'scaffold' ? ' — researching' : ''}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="lbl" htmlFor="rights-division">2 · State / province / county (if any)</label>
          {subdivisions ? (
            <select id="rights-division" className="field" value={division} onChange={e => { setDivision(e.target.value); setTrackedId(null); }}>
              <option value="">{market === 'NG' ? 'Whole Nigeria — federal ladder' : 'Whole market'}</option>
              {subdivisions.map(s => <option key={s.code} value={s.code}>{s.name}</option>)}
            </select>
          ) : (
            <div className="field flex items-center text-[var(--dim)]">National-level market — no sub-national consumer desk known here</div>
          )}
        </div>
      </div>

      {/* Step 2 — what went wrong */}
      <div>
        <label className="lbl" htmlFor="rights-search">3 · What went wrong?</label>
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--dim)] pointer-events-none" />
          <input id="rights-search" className="field pl-9" value={query} onChange={e => { setQuery(e.target.value); }} placeholder="type it your way — “bill too high”, “food made me ill”, “noise at night”…" autoComplete="off" />
        </div>
        <div className="mt-2 space-y-3 max-h-64 overflow-y-auto pr-1">
          {groups.map(([domain, issues]) => {
            const meta = DOMAIN_META[domain];
            const Icon = meta.icon;
            return (
              <div key={domain}>
                <div className="mono text-[8px] tracking-[0.25em] text-[var(--dim)] mb-1 flex items-center gap-1.5"><Icon size={10} />{meta.label.toUpperCase()}</div>
                <div className="flex flex-wrap gap-1.5">
                  {issues.map(i => (
                    <button key={i.id} onClick={() => { setIssueId(i.id); setTrackedId(null); }} className={cx(
                      'rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition-colors',
                      issueId === i.id ? 'border-[var(--gold)] bg-[rgba(242,193,78,0.12)] text-[var(--gold)]' : 'border-[var(--line2)] text-[var(--ink)] hover:border-[var(--gold)]',
                    )} title={i.sub}>{i.label}</button>
                  ))}
                </div>
              </div>
            );
          })}
          {groups.length === 0 && <p className="text-[11px] text-[var(--dim)]">No match — try one word (“bill”, “wage”, “noise”, “deposit”, “refund”).</p>}
        </div>
      </div>

      {/* The plan */}
      {plan && selectedIssue && (
        <div className="border-t border-[var(--line2)] pt-4 space-y-3">
          {/* facts feeding letters */}
          <div className="grid sm:grid-cols-3 gap-2">
            <input className="field" aria-label="Business, trader or provider" placeholder="Business / trader / provider" value={facts.business} onChange={e => { setF({ business: e.target.value }); }} />
            <input className="field" aria-label="Date or dates of the incident" placeholder="Date(s)" value={facts.date} onChange={e => { setF({ date: e.target.value }); }} />
            <input className="field" aria-label="Amount or loss" placeholder="Amount / loss (₦, $, £, €…)" value={facts.amount} onChange={e => { setF({ amount: e.target.value }); }} />
            <input className="field sm:col-span-2" aria-label="What happened — one line is fine" placeholder="What happened — one line is fine" value={facts.what} onChange={e => { setF({ what: e.target.value }); }} />
            <input className="field" aria-label="What you want done" placeholder="What you want done" value={facts.outcome} onChange={e => { setF({ outcome: e.target.value }); }} />
          </div>
          <label className="flex items-center gap-2 text-[11px] text-[var(--dim)]"><input type="checkbox" checked={caseFile.ill} onChange={e => { setCaseFile('ill', e.target.checked); }} className="accent-[#F2C14E] h-4 w-4" />Someone was made ill or hurt — keep medical records and any retained sample</label>
          <div className="rounded-2xl border border-[var(--line2)] p-4 space-y-2">
            <div className="mono text-[8px] tracking-[0.25em] text-[var(--dim)] flex items-center gap-1.5"><Camera size={10} className="text-[var(--cyan)]" />EVIDENCE — STAYS ON THIS DEVICE</div>
            <PhotoEvidence scope="case" />
          </div>

          {selectedIssue.urgent && (
            <p className="rounded-lg border border-[var(--red,#f87171)] bg-[rgba(248,113,113,0.08)] text-[11px] text-[var(--ink)] px-3 py-2">⚠ If anyone is seriously ill or injured, call your doctor or emergency services first. The complaint can wait an hour — the person cannot.</p>
          )}
          <button
            onClick={() => {
              const m = createMatter({
                market, ...(division ? { division } : {}), issueId: selectedIssue.id, issueLabel: selectedIssue.label,
                business: facts.business, date: facts.date, what: facts.what, amount: facts.amount ?? '',
              });
              track('matter_started');
              setTrackedId(m.id);
              window.setTimeout(() => { document.getElementById('matters')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80);
            }}
            disabled={trackedId !== null}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--gold)] text-[var(--gold)] py-2.5 mono text-[9px] tracking-[0.2em] uppercase hover:bg-[rgba(242,193,78,0.1)] disabled:opacity-60 disabled:border-[var(--green)] disabled:text-[var(--green)]"
          >
            {trackedId ? <><CheckCircle2 size={13} />Tracked — see THE TRACKER below</> : <><Send size={13} />Track this complaint — followed to resolution</>}
          </button>
          <div className="mono text-[9px] tracking-[0.25em] text-[var(--dim)]">YOUR LADDER — {plan.marketName.toUpperCase()}{plan.division ? ` · ${plan.division.toUpperCase()}` : ''} — STEPS IN ORDER</div>

          <ol className="space-y-2">
            {plan.ladder.map(step => {
              const st = statusMeta[step.status];
              const guide = step.guideId ? PORTAL_GUIDES[step.guideId] : undefined;
              return (
                <li key={step.order} className="rounded-xl border border-[var(--line2)] p-3 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="mono text-[9px] w-6 h-6 flex items-center justify-center rounded-full border border-[var(--line2)] text-[var(--dim)]">{step.order + 1}</span>
                    <span className="mono text-[8px] tracking-[0.2em] text-[var(--dim)]">{LEVEL_LABEL[step.level]}</span>
                    <span className={st.chip}>{st.label}</span>
                  </div>
                  <div className="font-semibold text-[13px] text-[var(--ink)]">{step.name}</div>
                  <p className="text-[11px] text-[var(--dim)] leading-snug">{step.how}</p>
                  {step.note && <p className="text-[10px] text-[var(--gold)] leading-snug border-l-2 border-[var(--gold)] pl-2">{step.note}</p>}
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {step.url && (
                      <a href={step.url} target="_blank" rel="noreferrer" className="chip chip-cyan hover:underline inline-flex items-center gap-1">Open official portal<ChevronRight size={10} /></a>
                    )}
                    {step.strategy === 'letter' && (
                      <button className="chip hover:border-[var(--gold)] hover:text-[var(--gold)]" onClick={() => { setOpenGuide(openGuide === `${step.order}:letter` ? null : `${step.order}:letter`); }}>Auto-load complaint body</button>
                    )}
                    {guide && (
                      <button className="chip chip-cyan inline-flex items-center gap-1" onClick={() => { setOpenGuide(openGuide === step.order.toString() ? null : step.order.toString()); }}><ExternalLink size={10} />Guide{openGuide === step.order.toString() ? ' ▴' : ' ▾'}</button>
                    )}
                  </div>

                  {/* Guided portal steps */}
                  {guide && openGuide === step.order.toString() && (
                    <div className="rounded-lg border border-[var(--line2)] bg-[rgba(255,255,255,0.02)] p-3 space-y-2 text-[11px]">
                      <div className="mono text-[8px] tracking-[0.25em] text-[var(--dim)]">GUIDED — {guide.heading.toUpperCase()}</div>
                      <ol className="list-decimal pl-4 space-y-1 text-[var(--ink)]">
                        {guide.steps.map((s, i) => <li key={i}>{s}</li>)}
                      </ol>
                      <div className="text-[var(--dim)]"><span className="mono text-[8px] text-[var(--dim)]">ATTACH: </span>{guide.attach.join(' · ')}</div>
                      <div className="text-[var(--dim)]"><span className="mono text-[8px] text-[var(--dim)]">AVOID: </span>{guide.avoid.join(' · ')}</div>
                      <div><span className="mono text-[8px] text-[var(--dim)]">TIMELINE: </span><span className="text-[var(--ink)]">{guide.timeline}</span></div>
                      {guide.caveat && <p className="text-[10px] text-[var(--gold)] border-l-2 border-[var(--gold)] pl-2">{guide.caveat}</p>}
                      <div className="mono text-[8px] text-[var(--dim)]">PASTE THIS (edit freely):</div>
                      <pre className="whitespace-pre-wrap text-[10px] leading-snug bg-black/30 rounded-lg p-2 max-h-40 overflow-y-auto">{guide.script}</pre>
                    </div>
                  )}

                  {/* Auto complaint body */}
                  {step.strategy === 'letter' && openGuide === `${step.order}:letter` && (
                    <div className="rounded-lg border border-[var(--gold)] bg-[rgba(242,193,78,0.05)] p-3 space-y-1.5">
                      <div className="mono text-[8px] tracking-[0.25em] text-[var(--gold)]">AUTO-LOADED COMPLAINT — TO {step.level === 'company' ? 'THE BUSINESS' : 'THE REGULATOR / COURT'}</div>
                      <pre className="whitespace-pre-wrap text-[9.5px] leading-snug max-h-56 overflow-y-auto text-[var(--ink)]">{step.level === 'company' ? letterText : regulatorLetterText}</pre>
                      <div className="flex flex-wrap gap-1.5">
                        <button className="chip chip-gold inline-flex items-center gap-1" onClick={() => { copy(step.level === 'company' ? letterText : regulatorLetterText); }}><ClipboardCopy size={10} />{copied ? 'Copied ✓' : 'Copy body'}</button>
                        <button className="chip chip-gold inline-flex items-center gap-1" onClick={() => { downloadText('petty-complaint.txt', step.level === 'company' ? letterText : regulatorLetterText); }}><Download size={10} />Download (.txt)</button>
                        <button className="chip inline-flex items-center gap-1" onClick={() => { printDocument('Petty — Complaint Body', step.level === 'company' ? letterText : regulatorLetterText); }}><Printer size={10} />Print / PDF</button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          <p className="mono text-[8px] text-[var(--dim)]">Information, not legal or financial advice · not affiliated with any regulator · verified stamps as marked above · your complaint stays on your device until you send it · Citation or silence — Petty prints no statute it has not read.</p>
        </div>
      )}
    </section>
  );
}
