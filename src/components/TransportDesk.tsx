import { useMemo, useState } from 'react';
import { Train, Bus, Ship, TriangleAlert, FileText, Printer, ListChecks, ShieldAlert } from 'lucide-react';
import { SectionHeader } from './ui/SectionHeader';
import { PopVerdict } from './ui/Motion';
import { cx, downloadText } from '../lib/ui';
import { coachBrief, COACH_VERIFIED_AT, type CoachFacts } from '../lib/coach';
import { edgeCoachEnabled, edgeRetell } from '../lib/aiEdge';
import { printDocument } from '../lib/print';
import {
  euRailComp, euCoachComp, euFerryComp, ukDelayRepay, gapCard, transportRouting, transportDemandLetter, fmtAmount, TRANSPORT_VERIFIED_AT,
  type TransportMode,
} from '../transport';

const MODE_LIST: TransportMode[] = ['eu_rail', 'eu_coach', 'eu_ferry', 'uk_rail', 'us', 'ca', 'au'];
const MODE_META: Record<TransportMode, { label: string; icon: typeof Train }> = {
  eu_rail: { label: 'EU rail', icon: Train },
  eu_coach: { label: 'EU bus & coach', icon: Bus },
  eu_ferry: { label: 'EU ferry / inland waterway', icon: Ship },
  uk_rail: { label: 'UK rail — Delay Repay', icon: Train },
  us: { label: 'US rail / bus', icon: Train },
  ca: { label: 'Canada (VIA Rail)', icon: Train },
  au: { label: 'Australia (ACL)', icon: Train },
};
const ccyOf = (m: TransportMode): 'EUR' | 'GBP' | 'USD' | 'CAD' | 'AUD' =>
  m === 'uk_rail' ? 'GBP' : m === 'us' ? 'USD' : m === 'ca' ? 'CAD' : m === 'au' ? 'AUD' : 'EUR';

interface FormState {
  mode: TransportMode;
  delayMinutes: number; ticketPrice: number; scheduledJourneyHours: number;
  distanceKm: number; departurePoint: 'terminal' | 'stop'; choiceOffered: boolean;
  returnJourney: boolean; delayRepay15: boolean; claimAmount: number;
  carrier: string; route: string; ticketRef: string; whatHappened: string;
  passengerName: string; address: string;
}

function Stat({ label, value, hot }: { label: string; value: string; hot?: boolean }) {
  return (
    <div className="rounded-xl border border-[var(--line2)] p-3">
      <div className="mono text-[8px] tracking-[0.22em] text-[var(--dim)]">{label}</div>
      <div className={cx('font-display text-lg mt-1', hot ? 'text-[var(--gold)]' : 'text-[var(--ink)]')}>{value}</div>
    </div>
  );
}

export default function TransportDesk() {
  const [f, setF] = useState<FormState>({
    mode: 'eu_rail', delayMinutes: 150, ticketPrice: 86.5, scheduledJourneyHours: 3,
    distanceKm: 420, departurePoint: 'terminal', choiceOffered: false,
    returnJourney: false, delayRepay15: true, claimAmount: 120,
    carrier: 'Example Rail Co', route: 'London King’s Cross → Edinburgh Waverley', ticketRef: 'BK-482913',
    whatHappened: 'Delayed departure; no refund or re-routing offered at the barrier; reached final destination 2h30 late.',
    passengerName: 'Ada Okafor', address: '14 Harbour View Road, Ibadan 200285',
  });
  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { setF(prev => ({ ...prev, [k]: e.target.type === 'checkbox' ? (e.target).checked : e.target.type === 'number' ? Number(e.target.value) : e.target.value })); };
  const setChecked = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) => { setF(prev => ({ ...prev, [k]: e.target.checked })); };
  const setMode = (m: TransportMode) => () => { setF(prev => ({ ...prev, mode: m })); };

  const v = useMemo(() => {
    switch (f.mode) {
      case 'eu_rail': return { engine: 'rail' as const, r: euRailComp({ delayMinutes: f.delayMinutes, ticketPrice: f.ticketPrice, returnLeg: f.returnJourney }) };
      case 'eu_coach': return { engine: 'coach' as const, r: euCoachComp({ distanceKm: f.distanceKm, departureDelayMinutes: f.delayMinutes, overbooked: false, choiceOffered: f.choiceOffered, ticketPrice: f.ticketPrice, departurePoint: f.departurePoint }) };
      case 'eu_ferry': return { engine: 'ferry' as const, r: euFerryComp({ scheduledJourneyHours: f.scheduledJourneyHours, arrivalDelayMinutes: f.delayMinutes, ticketPrice: f.ticketPrice, returnJourney: f.returnJourney }) };
      case 'uk_rail': return { engine: 'ukrail' as const, r: ukDelayRepay({ delayMinutes: f.delayMinutes, singleFare: f.ticketPrice, returnFare: f.returnJourney ? f.ticketPrice : undefined, delayRepay15: f.delayRepay15 }) };
      default: return { engine: 'gap' as const, card: gapCard(f.mode) };
    }
  }, [f]);
  const routing = useMemo(() => transportRouting(f.mode), [f.mode]);
  /* Tier 0 coach — deterministic, cited, zero-network. Composes FROM the engine output. */
  const coachFacts = useMemo<CoachFacts>(() => ({
    mode: f.mode,
    delayMinutes: f.delayMinutes,
    pct: v.engine === 'rail' ? v.r.pct : v.engine === 'coach' ? v.r.pct : v.engine === 'ferry' ? v.r.pct : v.engine === 'ukrail' ? v.r.pct : null,
    amount: v.engine === 'rail' || v.engine === 'coach' || v.engine === 'ferry' || v.engine === 'ukrail' ? v.r.amount : null,
    choiceOffered: f.choiceOffered,
    distanceKm: f.distanceKm,
    scheduledJourneyHours: f.scheduledJourneyHours,
    delayRepay15: f.delayRepay15,
  }), [v, f]);
  const coach = useMemo(() => coachBrief(coachFacts), [coachFacts]);
  const [retelling, setRetelling] = useState(false);
  const [retell, setRetell] = useState<string | null>(null);
  const money = fmtAmount(0, ccyOf(f.mode)).replace(/0\.00$/, '');

  let headline: string;
  if (v.engine === 'rail') headline = v.r.payable ? `Demand ${fmtAmount(v.r.amount, 'EUR')} — Art. 19(1) of Reg. (EU) 2021/782.` : v.r.belowMinimum ? 'Below the €4 floor — still write; demand the threshold in writing (Art. 19(8)).' : 'Not yet — compensation vests at 60 minutes late at your FINAL destination.';
  else if (v.engine === 'coach') headline = v.r.payable ? `Demand ${fmtAmount(v.r.amount, 'EUR')} on top of your refund — Art. 19(2) of Reg. 181/2011.` : v.r.inScope ? 'Not owed — either ≤120 min or they offered you the choice. Or out of scope.' : 'Out of scope — service under 250 km.';
  else if (v.engine === 'ferry') headline = v.r.payable && v.r.pct > 0 ? `Demand ${fmtAmount(v.r.amount, 'EUR')} — Art. 19(1) of Reg. 1177/2010 (${v.r.pct}%).` : 'Not yet — below this journey-length band’s threshold.';
  else if (v.engine === 'ukrail') headline = v.r.pct > 0 ? `Demand ${fmtAmount(v.r.amount, 'GBP')} — Delay Repay band (NRCoT — scheme, not statute).` : 'Below the first Delay Repay band.';
  else headline = v.card.headline;

  const checklist: string[] = useMemo(() => {
    const items: string[] = [];
    if (v.engine === 'rail') {
      items.push(v.r.note);
      items.push('File to the RAILWAY UNDERTAKING in writing within 3 months of the incident (Art. 28(2)); their reasoned reply is due within 1 month (3 justified).');
      items.push('Request MONEY, not vouchers (Art. 19(7)); EU Small Claims if the NEB stalls; ADR if you live in the EU.');
      items.push('Strikes by THEIR staff do not defeat compensation; acts of another operator using the same track and of infrastructure/station managers do not either (Art. 19(10)).');
      items.push('Refunds/re-routing at 60+ minutes are yours regardless of compensation (Arts. 18(1), 18(3) — 100-minute rule); reimbursement within 30 days (Art. 18(5)).');
    } else if (v.engine === 'coach') {
      items.push(v.r.note);
      items.push('Complain to the carrier within 3 months; notice within 1 month, final reply within 3 months (Arts. 26–27 Reg. 181/2011).');
      items.push('Reimbursement within 14 days, in money (Art. 19(5)); for journeys >3h delayed >90 min you were owed snacks/meals (Art. 21).');
      items.push('Below 250 km scheduled distance: only limited rights survive — non-discrimination, PRM assistance (Arts. 4(2), 9–17); not the 50%.');
    } else if (v.engine === 'ferry') {
      items.push(v.r.note);
      items.push('Complain to the carrier within 2 months; notice within 1 month; final reply within 2 months (Arts. 24–25 Reg. 1177/2010).');
      items.push('Refund/re-routing on >90-minute expected departure delay — reimbursement within 7 days (Art. 18(3)); meal/refreshment rights if >90 min for journeys over 1h.');
      items.push('Weather defence Art. 20(4): they must PROVE the delay was caused by weather endangering safe operation, or unavoidable extraordinary circumstances — put them to proof.');
    } else if (v.engine === 'ukrail') {
      items.push(v.r.note);
      items.push('Lodge the Delay Repay claim with the TRAIN OPERATOR — usually within 28 days. Fee refunds + penalty-fare appeals are separate lanes.');
      items.push('If rejected or silent for 40 working days (or deadlock): Rail Ombudsman — free; ≤ £2,500; binding on the operator; TfL excluded.');
      items.push('Consequential loss is excluded — you claim the fare band, not train fares home unless the operator’s policy says otherwise.');
    } else {
      items.push(...v.card.grounds);
      items.push(`First step: ${v.card.firstStep}`);
      items.push('Keep every receipt — meals, hotel, re-booked fares; your recoverable figure is your actual reasonably-foreseeable loss.');
    }
    return items;
  }, [v]);

  const letter = () => { downloadText('petty-transport-demand.txt', transportDemandLetter({
    mode: f.mode, carrier: f.carrier, route: f.route, ticketRef: f.ticketRef, ticketPrice: f.ticketPrice,
    returnJourney: f.returnJourney, delayMinutes: f.delayMinutes, scheduledJourneyHours: f.scheduledJourneyHours,
    distanceKm: f.distanceKm, choiceOffered: f.choiceOffered, departurePoint: f.departurePoint, delayRepay15: f.delayRepay15,
    claimAmount: f.claimAmount, whatHappened: f.whatHappened, passengerName: f.passengerName, address: f.address,
  })); };

  const modeMeta = MODE_META[f.mode];
  const ModeIcon = modeMeta.icon;

  return (
    <section className="panel p-5 space-y-4">
      <SectionHeader icon={ModeIcon} kicker="Delay & disruption desk" title="They owe you money — here’s the receipt." right={<span className="chip chip-cyan"><ShieldAlert size={10} />NO OUTCOME PROMISED</span>} />
      <p className="text-[12px] text-[var(--dim)]">Commercial rail, bus/coach and ferries carry real compensation law — mostly in Europe. This desk wires the fixed regimes where they exist (EU 2021/782 · 181/2011 · 1177/2010; UK Delay Repay — scheme, not statute) and the honest gap cards where they do not (US · Canada · Australia — ACL claim for actual loss only). Your demand letter cites the exact articles. Nobody pays because you asked nicely; you pay nobody — complaint goes to whoever can actually punish them.</p>

      {/* mode picker */}
      <div className="flex flex-wrap gap-1.5">
        {MODE_LIST.map(id => {
          const meta = MODE_META[id];
          const I = meta.icon;
          const active = f.mode === id;
          return (
            <button key={id} onClick={setMode(id)} className={cx('flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 mono text-[9px] tracking-wide transition-colors', active ? 'border-[var(--gold)] text-[var(--gold)] bg-[rgba(242,193,78,0.08)]' : 'border-[var(--line2)] text-[var(--dim)] hover:text-[var(--ink)]')} aria-pressed={active}>
              <I size={11} aria-hidden />{meta.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
        <div><label className="lbl" htmlFor="dm">Arrival delay (min)</label><input id="dm" type="number" min={0} className="field" value={f.delayMinutes} onChange={set('delayMinutes')} /></div>
        <div><label className="lbl" htmlFor="tp">Ticket price ({money.trim()})</label><input id="tp" type="number" min={0} step="0.01" className="field" value={f.ticketPrice} onChange={set('ticketPrice')} /></div>
        {f.mode === 'eu_ferry' && (
          <div><label className="lbl" htmlFor="sj">Scheduled journey (h)</label><input id="sj" type="number" step="0.5" min={0.5} className="field" value={f.scheduledJourneyHours} onChange={set('scheduledJourneyHours')} /></div>
        )}
        {f.mode === 'eu_coach' && (
          <>
            <div><label className="lbl" htmlFor="dk">Scheduled distance (km)</label><input id="dk" type="number" min={0} className="field" value={f.distanceKm} onChange={set('distanceKm')} /></div>
            <div><label className="lbl" htmlFor="dp">Departure point</label>
              <select id="dp" className="field" value={f.departurePoint} onChange={e => { const val = e.target.value; if (val === 'terminal' || val === 'stop') setF(prev => ({ ...prev, departurePoint: val })); }}>
                <option value="terminal">Terminal</option>
                <option value="stop">Bus stop</option>
              </select></div>
            <label className="col-span-2 md:col-span-3 flex items-center gap-2 text-[12px] text-[var(--dim)] pt-1">
              <input type="checkbox" checked={f.choiceOffered} onChange={setChecked('choiceOffered')} className="accent-[#F2C14E] h-4 w-4" />
              Carrier offered me re-routing or refund at the time — discharges Art. 19(1); the 50% top-up (Art. 19(2)) is not owed
            </label>
          </>
        )}
        {f.mode === 'uk_rail' && (
          <label className="col-span-2 md:col-span-1 flex items-center gap-2 text-[12px] text-[var(--dim)] self-end pb-2">
            <input type="checkbox" checked={f.delayRepay15} onChange={setChecked('delayRepay15')} className="accent-[#F2C14E] h-4 w-4" />
            Delay Repay 15 operator (15-min band, 25%)
          </label>
        )}
        {(f.mode === 'eu_rail' || f.mode === 'eu_ferry') && (
          <label className="flex items-center gap-2 text-[12px] text-[var(--dim)] self-end pb-2">
            <input type="checkbox" checked={f.returnJourney} onChange={setChecked('returnJourney')} className="accent-[#F2C14E] h-4 w-4" />
            Return journey (leg priced separately; no leg price → half)
          </label>
        )}
        {(f.mode === 'us' || f.mode === 'ca' || f.mode === 'au') && (
          <div><label className="lbl" htmlFor="cl">Out-of-pocket loss claimed ({money.trim()})</label><input id="cl" type="number" min={0} step="0.01" className="field" value={f.claimAmount} onChange={set('claimAmount')} /></div>
        )}
      </div>

      {/* live verdict */}
      <PopVerdict className="rounded-2xl border border-[rgba(242,193,78,0.35)] bg-[rgba(242,193,78,0.06)] p-4" ariaLive="polite">
        <div className="flex items-start gap-2">
          <TriangleAlert size={16} className="text-[var(--gold)] mt-0.5 shrink-0" aria-hidden />
          <p className="font-display text-[15px] text-[#f5e3b3]">{headline}</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3">
          <Stat label="REGIME" value={f.mode === 'eu_rail' ? 'EU 2021/782' : f.mode === 'eu_coach' ? 'EU 181/2011' : f.mode === 'eu_ferry' ? 'EU 1177/2010' : f.mode === 'uk_rail' ? 'NRCT scheme' : 'No fixed comp'} hot={f.mode !== 'us' && f.mode !== 'ca' && f.mode !== 'au'} />
          <Stat label="AMOUNT" value={v.engine === 'rail' ? fmtAmount(v.r.amount, 'EUR') : v.engine === 'coach' ? fmtAmount(v.r.amount, 'EUR') : v.engine === 'ferry' ? fmtAmount(v.r.amount, 'EUR') : v.engine === 'ukrail' ? fmtAmount(v.r.amount, 'GBP') : `Claim: ${fmtAmount(f.claimAmount, ccyOf(f.mode))}`} hot={v.engine !== 'gap' && v.r.amount > 0} />
          <Stat label="THEIR DEADLINE" value={f.mode === 'eu_coach' ? '14 d (refund) · 1 mo (50%)' : f.mode === 'uk_rail' ? '28 d to claim; 40 days to escalate' : f.mode === 'au' ? '14 days' : '1 month (money at your request)'} />
          <Stat label="STEP 2" value={f.mode === 'uk_rail' ? 'Rail Ombudsman' : (f.mode === 'au' ? 'PTO / fair trading' : f.mode === 'us' ? 'State AG → small claims' : f.mode === 'ca' ? 'CTA / small claims' : 'National enforcement body')} />
        </div>
        <ul className="mt-3 space-y-1.5">{checklist.map((c, i) => (
          <li key={i} className="flex items-start gap-2 text-[11px] text-[#c9cddb]"><ListChecks size={11} className="text-[var(--cyan)] mt-0.5 shrink-0" aria-hidden />{c}</li>
        ))}</ul>
        {/* Tier 0 coach — "why in 20 seconds": plain words, same statute, provenance printed. Never a model verdict. */}
        <details className="mt-3 rounded-xl border border-[rgba(89,213,240,0.25)] bg-[rgba(89,213,240,0.04)] group">
          <summary className="cursor-pointer list-none px-3 py-2 flex items-center justify-between gap-3 text-[10px] mono tracking-[0.2em] uppercase text-[var(--cyan)]">Why this answer — 20 seconds<span className="text-[var(--dim)] text-[9px]">cited, on-device</span></summary>
          <div className="px-3 pb-3 space-y-1.5 border-t border-[rgba(89,213,240,0.15)] pt-2">
            <p className="font-display text-[13px] text-[#d8ecf4]">{coach.headline}</p>
            <p className="text-[10.5px] text-[#b9c4d6] leading-relaxed">{coach.why}</p>
            <ul className="space-y-1">{coach.watch.map((w, i) => (
              <li key={i} className="flex items-start gap-1.5 text-[10px] text-[#c9a24e]"><TriangleAlert size={10} className="mt-0.5 shrink-0" aria-hidden />{w}</li>
            ))}</ul>
            <p className="mono text-[7.5px] text-[var(--dim)]">Composed on this device from the cited record · verified {COACH_VERIFIED_AT} · no AI in the verdict — ever · the law stays free</p>
            {/* Optional edge lane — renders ONLY when built with VITE_COACH_EDGE=1 AND workers/coach is deployed. Off ⇒ nothing here. */}
            {edgeCoachEnabled() && (
              <div className="pt-1">
                <button onClick={() => { setRetelling(true); void edgeRetell(coachFacts).then(r => { setRetelling(false); setRetell(r?.text ?? 'The edge lane is resting — the statute record above stands on its own.'); }); }} disabled={retelling}
                  className="mono text-[8.5px] uppercase tracking-[0.15em] border border-[rgba(89,213,240,0.4)] text-[var(--cyan)] rounded-lg px-2.5 py-1.5 hover:bg-[rgba(89,213,240,0.08)] disabled:opacity-50 transition-colors">
                  {retelling ? 'Softening the words…' : 'Re-tell in softer words (edge · free tier)'}
                </button>
                {retell !== null && <p className="text-[10.5px] text-[#c3d6dd] leading-relaxed mt-1.5 border-l-2 border-[rgba(89,213,240,0.35)] pl-2">{retell}<span className="block mono text-[7px] text-[var(--dim)] mt-1">Same numbers, softer words — the statute record governs · nothing was stored</span></p>}
              </div>
            )}
          </div>
        </details>
      </PopVerdict>

      {/* where the complaint goes if they ignore you */}
      <div className="rounded-xl border border-[var(--line2)] p-3 space-y-2">
        <div className="mono text-[9px] tracking-[0.25em] text-[var(--dim)]">COMPLAINT ROUTING — THE ONES IN CHARGE</div>
        <p className="text-[11px] text-[#c9cddb]"><span className="text-[var(--gold)]">Step 1 —</span> {routing.first}</p>
        <p className="text-[11px] text-[#c9cddb]"><span className="text-[var(--gold)]">Step 2 —</span> {routing.then}</p>
        <p className="mono text-[9px] text-[var(--dim)]">Portal: {routing.portal}</p>
        <p className="mono text-[9px] text-[#e6c87a]">{routing.note}</p>
      </div>

      {/* facts → letter */}
      <div className="grid grid-cols-2 gap-2.5">
        <input className="field" placeholder="Carrier (exact legal name)" value={f.carrier} onChange={set('carrier')} aria-label="Carrier" />
        <input className="field" placeholder="Route — from → to" value={f.route} onChange={set('route')} aria-label="Route" />
        <input className="field" placeholder="Ticket / booking ref" value={f.ticketRef} onChange={set('ticketRef')} aria-label="Ticket reference" />
        <input className="field" placeholder="Passenger name" value={f.passengerName} onChange={set('passengerName')} aria-label="Passenger name" />
        <input className="field col-span-2" placeholder="Postal address" value={f.address} onChange={set('address')} aria-label="Address" />
        <textarea className="field col-span-2" rows={2} placeholder="What happened — delay, cause, who told you what, receipts…" value={f.whatHappened} onChange={e => { setF(prev => ({ ...prev, whatHappened: e.target.value })); }} aria-label="What happened" />
      </div>
      <div className="flex gap-2">
        <button onClick={letter} className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[var(--gold)] text-black font-bold py-3 mono text-[10px] tracking-[0.2em] uppercase hover:bg-[var(--gold2)]"><FileText size={14} />Generate demand letter (.txt)</button>
        <button onClick={() => { printDocument('Petty — Transport Delay Demand', transportDemandLetter({ mode: f.mode, carrier: f.carrier, route: f.route, ticketRef: f.ticketRef, ticketPrice: f.ticketPrice, returnJourney: f.returnJourney, delayMinutes: f.delayMinutes, scheduledJourneyHours: f.scheduledJourneyHours, distanceKm: f.distanceKm, choiceOffered: f.choiceOffered, departurePoint: f.departurePoint, delayRepay15: f.delayRepay15, claimAmount: f.claimAmount, whatHappened: f.whatHappened, passengerName: f.passengerName, address: f.address })); }} aria-label="Print or save as PDF" title="Print / save as PDF" className="w-12 flex items-center justify-center rounded-xl border border-[var(--line2)] text-[var(--dim)] hover:text-[var(--ink)] hover:border-[var(--gold)]"><Printer size={16} /></button>
      </div>
      <p className="mono text-[8px] text-[var(--dim)]">Verified against the consolidated Official Journal text + NRCoT 2026-11-29 ({TRANSPORT_VERIFIED_AT}): rail Reg. (EU) 2021/782 Arts. 18/19/28/33 · coach Reg. (EU) 181/2011 Arts. 2/19/21/26–28 · ferry Reg. (EU) 1177/2010 Arts. 18–25 · UK Delay Repay is a National Rail Conditions of Travel scheme, NOT a statute · US/Canada have no fixed rail/bus compensation · Australia ACL ss. 60/62/267(4) — claim your actual loss. Statutes simplified; never legal advice; outcomes never guaranteed — escalate via the named body. No service stripe, no public shaming.</p>
    </section>
  );
}
