/* Petty — THE TRACKER. One card per complaint, from filed to resolved.
 * Local-first; with an account + vault sync, matters travel as AES-256-GCM envelopes
 * with ONLY the follow-up date in plaintext (disclosed in Terms). No server, no LLM,
 * no one else's eyes on a dispute about money you are owed. */
import { useState } from 'react';
import { getPlan } from '../config/billing';
import { safeGet, safeSet } from '../lib/safeStorage';
import {
  NotebookPen, ChevronDown, Trash2, Send, ArrowUpRight, RotateCcw, FileDown, Banknote, Scale, ShieldCheck, FileText,
} from 'lucide-react';
import { SectionHeader } from './ui/SectionHeader';
import { cx, downloadText } from '../lib/ui';
import { buildDossier } from '../lib/dossier';
import {
  listMatters, getMatter, markFiled, markResolved, removeMatter, setStatus,
  tallyRecoveries, type Matter, type MatterStatus,
} from '../lib/matters';

const STATUS_META: Record<MatterStatus, { label: string; chip: string }> = {
  open: { label: 'OPEN — NOT FILED', chip: 'chip chip-gold' },
  filed: { label: 'FILED', chip: 'chip chip-cyan' },
  awaiting: { label: 'AWAITING RESPONSE', chip: 'chip chip-cyan' },
  response: { label: 'RESPONSE RECEIVED', chip: 'chip chip-green' },
  resolved: { label: 'RESOLVED', chip: 'chip chip-green' },
  escalated: { label: 'ESCALATED', chip: 'chip chip-red' },
  closed: { label: 'CLOSED', chip: 'chip' },
};
const QUICK_FOLLOW_UP = [14, 28, 56];
const addDays = (days: number): string => {
  const d = new Date(Date.now() + days * 86_400_000);
  return d.toISOString().slice(0, 10);
};
const money = (currency: string, amount: number): string => {
  if (currency === '—') return `${amount.toLocaleString()} (no currency)`;
  try { return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: currency === 'JPY' ? 0 : 2 }).format(amount); }
  catch { return `${currency} ${amount.toLocaleString()}`; }
};

function MatterCard({ matter, onChange, onWin }: { matter: Matter; onChange: () => void; onWin: () => void }) {
  const [open, setOpen] = useState(false);
  const [refNo, setRefNo] = useState(matter.referenceNo ?? '');
  const [expected, setExpected] = useState(matter.expectedResponseAt ?? '');
  const [recovery, setRecovery] = useState(matter.recoveryAmount ?? '');
  const [outcome, setOutcome] = useState(matter.outcome ?? '');
  const meta = STATUS_META[matter.status];
  const current = getMatter(matter.id) ?? matter;

  return (
    <div className="rounded-2xl border border-[var(--line2)] bg-[var(--panel2)] overflow-hidden">
      <button onClick={() => { setOpen(o => !o); }} className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[var(--panel)] transition-colors" aria-expanded={open}>
        <span className="min-w-0">
          <span className="mono text-[8px] tracking-[0.2em] text-[var(--dim)] block">{matter.market}{matter.division ? ` · ${matter.division.toUpperCase()}` : ''} · {new Date(matter.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }).toUpperCase()}</span>
          <span className="text-[12.5px] text-[var(--ink)] block truncate">{matter.business || matter.issueLabel}</span>
          <span className="mono text-[8px] text-[var(--dim)] block truncate">{matter.issueLabel}{current.expectedResponseAt && current.status !== 'resolved' ? ` · FOLLOW UP ${current.expectedResponseAt}` : ''}</span>
        </span>
        <span className="flex items-center gap-2 shrink-0">
          <span className={meta.chip}>{meta.label}</span>
          <ChevronDown size={15} className={cx('text-[var(--dim)] transition-transform', open && 'rotate-180')} aria-hidden />
        </span>
      </button>

      {open && (
        <div className="border-t border-[var(--line2)] px-4 py-4 space-y-3">
          <div className="grid sm:grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-lg border border-[var(--line)] p-2.5"><span className="mono text-[8px] text-[var(--dim)] block">AGAINST</span>{matter.business || '—'}</div>
            <div className="rounded-lg border border-[var(--line)] p-2.5"><span className="mono text-[8px] text-[var(--dim)] block">DATE(S)</span>{matter.date || '—'}{matter.amount ? <span className="block text-[var(--dim)]">{matter.amount}</span> : null}</div>
          </div>
          {matter.what && <p className="text-[11px] text-[#c9cddb] leading-relaxed whitespace-pre-wrap rounded-lg border border-[var(--line)] p-2.5">{matter.what}</p>}

          {matter.status !== 'resolved' && matter.status !== 'closed' && (
            <div className="rounded-xl border border-[var(--line)] p-3 space-y-2">
              <div className="mono text-[8px] tracking-[0.25em] text-[var(--dim)]">WHEN / WHERE IT GOES (FILED)</div>
              <div className="grid sm:grid-cols-2 gap-2">
                <input className="field" placeholder="Reference no. (portal/letter)" value={refNo} onChange={e => { setRefNo(e.target.value); }} aria-label="Reference number" />
                <input className="field" type="date" value={expected} onChange={e => { setExpected(e.target.value); }} aria-label="Expected response date" />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mono text-[8px] text-[var(--dim)]">QUICK:</span>
                {QUICK_FOLLOW_UP.map(d => <button key={d} onClick={() => { setExpected(addDays(d)); }} className="chip hover:border-[var(--gold)] hover:text-[var(--ink)]">+{d} days</button>)}
                <span className="mono text-[7px] text-[var(--dim)]">56 days ≈ FOS 8-week frame</span>
              </div>
              <button onClick={() => { markFiled(current.id, refNo, expected || null); onChange(); }} className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--gold)] text-black font-bold py-2 mono text-[9px] tracking-[0.2em] uppercase hover:bg-[var(--gold2)]"><Send size={12} />Mark filed + set the follow-up clock</button>
              <p className="mono text-[7.5px] text-[var(--dim)]">Set an expected date → it joins your Clockwatch (source: complaint). Petty reminds nothing by itself — you check the Clockwatch.</p>
            </div>
          )}

          {(matter.status === 'filed' || matter.status === 'awaiting') && (
            <button onClick={() => { setStatus(current.id, 'response', {}, 'Response received'); onChange(); }} className="w-full rounded-xl border border-[var(--line2)] text-[var(--cyan)] py-2 mono text-[9px] tracking-[0.2em] uppercase hover:border-[var(--cyan)]">They responded — log it</button>
          )}

          <div className="rounded-xl border border-[var(--line)] p-3 space-y-2">
            <div className="mono text-[8px] tracking-[0.25em] text-[var(--dim)] flex items-center gap-1.5"><Banknote size={10} className="text-[var(--green)]" />RESOLUTION & RECOVERY</div>
            <input className="field" placeholder="What you recovered — e.g. ₦150,000 / $1,200.50 / £340" value={recovery} onChange={e => { setRecovery(e.target.value); }} aria-label="Recovery amount" />
            <textarea className="field min-h-[64px]" placeholder="How it ended — rebill, refund, voucher, apology, dropped fees…" value={outcome} onChange={e => { setOutcome(e.target.value); }} aria-label="Outcome" />
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => { markResolved(current.id, recovery, outcome); onChange(); onWin(); }} className="rounded-xl border border-[var(--green)] text-[var(--green)] py-2 mono text-[9px] tracking-[0.15em] uppercase hover:bg-[rgba(61,220,151,0.08)]">Resolved — log recovery</button>
              <button onClick={() => { setStatus(current.id, 'escalated', { ...(outcome.trim() ? { outcome: outcome.trim() } : {}) }, 'Escalated to next rung/court'); onChange(); }} className="rounded-xl border border-[#ff8a8a] text-[#ff8a8a] py-2 mono text-[9px] tracking-[0.15em] uppercase hover:bg-[rgba(255,138,138,0.08)] inline-flex items-center justify-center gap-1.5"><ArrowUpRight size={12} />Escalate</button>
            </div>
            {matter.status === 'resolved' && (
              <button onClick={() => { setStatus(current.id, 'open', {}, 'Reopened'); onChange(); }} className="mono text-[8px] text-[var(--dim)] hover:text-[var(--ink)] inline-flex items-center gap-1.5 pt-1"><RotateCcw size={11} />Reopen this matter</button>
            )}
          </div>

          {matter.events.length > 0 && (
            <div>
              <div className="mono text-[8px] tracking-[0.25em] text-[var(--dim)] mb-1.5">TIMELINE — ON THIS DEVICE</div>
              <ol className="space-y-1.5">
                {matter.events.slice().reverse().map((e, i) => (
                  <li key={i} className="flex items-baseline gap-2 text-[10px] text-[#c9cddb]"><span className="mono text-[8px] text-[var(--dim)] shrink-0 w-[86px]">{new Date(e.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }).toUpperCase()}</span><span>{e.label}</span></li>
                ))}
              </ol>
            </div>
          )}

          <div className="flex items-center justify-between pt-1 border-t border-[var(--line)]">
            <button onClick={() => { if (window.confirm('Delete this tracked matter on this device? (Photos in the case file are separate.)')) { removeMatter(current.id); onChange(); } }} className="mono text-[9px] text-[#e6a2a2] hover:text-[#ff8a8a] inline-flex items-center gap-1.5"><Trash2 size={12} />Delete matter</button>
            <span className="mono text-[7.5px] text-[var(--dim)]">Updated {new Date(matter.updatedAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Matters() {
  const [matters, setMatters] = useState<Matter[]>(() => listMatters());
  const [winNudge, setWinNudge] = useState(false);
  const refresh = () => { setMatters(listMatters()); };
  const nudgeCount = Number(safeGet('petty.win-nudge.v1') ?? '0');
  const showNudge = winNudge && getPlan() !== 'household' && Number.isFinite(nudgeCount) && nudgeCount < 3;
  const bumpNudge = () => { safeSet('petty.win-nudge.v1', String(nudgeCount + 1)); setWinNudge(false); };
  const seeBlackBook = () => { bumpNudge(); window.dispatchEvent(new CustomEvent('petty:go-view', { detail: 'vault' })); };
  const tally = tallyRecoveries(matters);
  const openCount = matters.filter(m => m.status !== 'resolved' && m.status !== 'closed').length;

  return (
    <section id="matters" className="panel p-5 space-y-4 scroll-mt-4">
      <SectionHeader
        icon={NotebookPen}
        kicker="THE TRACKER — FILED → FOLLOWED → PAID"
        title="Every complaint, followed to resolution"
        right={<span className="chip chip-cyan"><ShieldCheck size={10} />ON THIS DEVICE</span>}
      />
      {showNudge && (
        <div role="status" className="rounded-2xl border border-[rgba(242,193,78,0.4)] bg-[rgba(242,193,78,0.07)] px-4 py-3 flex items-start gap-3">
          <Banknote size={18} className="text-[var(--gold)] shrink-0 mt-0.5" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="text-[11.5px] text-[var(--ink)] leading-snug"><strong>That was earned.</strong> The law stays free — but Petty Premium is the filing cabinet behind wins like this: unlimited clocks, advocate dossiers, audit-refresh priority. <span className="text-[var(--gold)]">$8.88/mo or $88.80/yr</span>, flat, cancel anytime.</p>
            <div className="mt-2 flex items-center gap-3">
              <button onClick={seeBlackBook} className="mono text-[8px] tracking-[0.2em] uppercase rounded-lg bg-[var(--gold)] text-black font-bold px-3 py-1.5 hover:bg-[var(--gold2)]">See the Black Book</button>
              <button onClick={bumpNudge} className="mono text-[8px] tracking-[0.2em] uppercase text-[var(--dim)] hover:text-[var(--ink)]">Not today</button>
            </div>
          </div>
        </div>
      )}
      {matters.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--line2)] p-6 text-center space-y-2">
          <Scale size={22} className="mx-auto text-[var(--gold)]" aria-hidden />
          <p className="text-[12px] text-[var(--ink)]">Nothing tracked yet — and no rush. The day something is owed to you, this is where the follow-through lives.</p>
          <p className="text-[10.5px] text-[var(--dim)]">Build your complaint in the desk above, then press <span className="text-[var(--gold)]">TRACK THIS COMPLAINT</span>. It joins here with a follow-up clock and a running tally of what you recovered.</p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip">{openCount} OPEN</span>
            <span className="chip">{tally.resolved} RESOLVED</span>
            {tally.slices.map(s => <span key={s.currency} className="chip chip-green">RECOVERED {money(s.currency, s.amount)}</span>)}
            {tally.untracked > 0 && <span className="mono text-[8px] text-[var(--dim)]">+ {tally.untracked} resolved without a tracked amount</span>}
            <button onClick={() => { const first = matters.find(m => m.status !== 'resolved' && m.status !== 'closed') ?? matters[0]; if (first) downloadText(`petty-dossier-${first.id.slice(0, 8)}.txt`, buildDossier(first)); }} className="mono text-[8px] tracking-[0.2em] uppercase text-[var(--gold)] hover:text-[var(--ink)] inline-flex items-center gap-1.5 ml-auto" title="Advocate Dossier for your newest open matter — caption, timeline, clocks, doctrine footer"><FileText size={11} />Advocate Dossier</button>
            <button onClick={() => { downloadText('petty-matters.json', JSON.stringify(matters, null, 2)); }} className="mono text-[8px] tracking-[0.2em] uppercase text-[var(--dim)] hover:text-[var(--ink)] inline-flex items-center gap-1.5" title="Download every tracked matter (incl. timeline) as JSON"><FileDown size={11} />Export JSON</button>
          </div>
          <div className="space-y-2.5">
            {matters.map(m => <MatterCard key={m.id} matter={m} onChange={refresh} onWin={() => { setWinNudge(true); }} />)}
          </div>
        </>
      )}
      <p className="mono text-[8px] text-[var(--dim)] leading-relaxed border-t border-[var(--line)] pt-3">Tracking is bookkeeping, not legal advice — deadlines you invent here are yours to keep. Petty stores this on-device; with an account + vault sync it travels as ciphertext (only the follow-up date is plaintext — see Terms § Accounts). Exports and the Stripe portal are the exits.</p>
    </section>
  );
}
