import { useMemo, useState } from 'react';
import { Landmark, Plane, Download, ListChecks, ShieldCheck, TriangleAlert, FileText, Printer } from 'lucide-react';
import type { CountryPack } from '../data/packs';
import { assessLuggage, luggageLetter, namePermutations, addressPermutations, claimTargets, SDR_VERIFIED_AT, type RouteKind } from '../statutes';
import { SectionHeader } from './ui/SectionHeader';
import { PopVerdict } from './ui/Motion';
import { cx, downloadText } from '../lib/ui';
import { track } from '../lib/telemetry';
import DepositPacket from './DepositPacket';
import WagePacket from './WagePacket';
import SettlementWatchlist from './SettlementWatchlist';
import RightsDesk from './RightsDesk';
import Drill from './Drill';
import Matters from './Matters';
import Clockwatch from './Clockwatch';
import TransportDesk from './TransportDesk';
import { printDocument } from '../lib/print';

function Unclaimed({ pack }: { pack: CountryPack }) {
  const [first, setFirst] = useState(''); const [last, setLast] = useState(''); const [maiden, setMaiden] = useState('');
  const [street, setStreet] = useState(''); const [city, setCity] = useState(''); const [zip, setZip] = useState('');
  const names = useMemo(() => (first.trim() && last.trim() ? namePermutations(first, last, maiden || undefined) : []), [first, last, maiden]);
  const addresses = useMemo(() => (street.trim() ? addressPermutations(street, city, zip) : []), [street, city, zip]);
  const MARKET_CODE: Record<string, string> = { US: 'US', GB: 'UK', CA: 'CA', AU: 'AU' };
  const marketKey = pack.code === 'GL' ? 'GL' : (MARKET_CODE[pack.code] ?? pack.code);
  const markets = useMemo(() => (marketKey === 'GL' ? ['US', 'UK', 'CA', 'AU'] : [marketKey]), [marketKey]);
  const targets = useMemo(() => claimTargets(markets), [markets]);

  const packet = () => [
    'PETTY — UNCLAIMED PROPERTY SEARCH PACK (they owe you; do it properly)',
    `Generated: ${new Date().toISOString()} · Market(s): ${markets.join(', ')}`,
    '',
    '== NAME VARIANTS TO SEARCH (exact → phonetic) ==',
    ...names.map((n, i) => `${String(i + 1).padStart(2, ' ')}. ${n}`),
    '',
    '== ADDRESS VARIANTS ==',
    ...addresses.map(a => ` - ${a}`),
    '',
    '== WHERE TO SEARCH (flat-fee advisors ONLY — never % finders) ==',
    ...targets.map(t => ` * ${t.name} — ${t.url}\n     covers: ${t.covers}`),
    '',
    '== RULES THAT KEEP YOU SAFE ==',
    ' - Government finders never take a % at the agency stage; licensed locate services are the only lawful % model.',
    ' - Agency never charges upfront; any "fee to release funds" is a scam.',
    ' - Unclaimed property NEVER expires unclaimed, but holder-to-state windows (3–5 yrs dormancy) do apply — file promptly.',
    ' - Information, not financial advice. Verify matches on official portals only.',
  ].join('\n');

  return (
    <section className="panel p-5 space-y-4">
      <SectionHeader icon={Landmark} kicker="Unclaimed money" title="Permutation builder" right={<span className="chip chip-gold"><ShieldCheck size={10} />NO FINDER FEES — EVER</span>} />
      <div className="grid grid-cols-2 gap-2.5">
        <div><label className="lbl" htmlFor="fn">First name</label><input id="fn" className="field" value={first} onChange={e => { setFirst(e.target.value); }} placeholder="e.g. Alex" autoComplete="given-name" /></div>
        <div><label className="lbl" htmlFor="ln">Last name</label><input id="ln" className="field" value={last} onChange={e => { setLast(e.target.value); }} placeholder="e.g. Rivera" autoComplete="family-name" /></div>
        <div className="col-span-2"><label className="lbl" htmlFor="mn">Maiden / former name (optional)</label><input id="mn" className="field" value={maiden} onChange={e => { setMaiden(e.target.value); }} placeholder="maiden, former surname, alias…" /></div>
        <div className="col-span-2"><label className="lbl" htmlFor="st">Last known street</label><input id="st" className="field" value={street} onChange={e => { setStreet(e.target.value); }} placeholder="e.g. 12 Example Street" autoComplete="street-address" /></div>
        <div><label className="lbl" htmlFor="ct">City</label><input id="ct" className="field" value={city} onChange={e => { setCity(e.target.value); }} placeholder="e.g. Springfield" autoComplete="address-level2" /></div>
        <div><label className="lbl" htmlFor="zp">Postcode / ZIP</label><input id="zp" className="field" value={zip} onChange={e => { setZip(e.target.value); }} placeholder="e.g. 12345" autoComplete="postal-code" inputMode="text" /></div>
      </div>

      <div>
        <div className="mono text-[9px] tracking-[0.25em] text-[var(--dim)] mb-1.5">NAME VARIANTS — {names.length}</div>
        <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">{names.map(n => <span key={n} className="chip">{n}</span>)}{names.length === 0 && <span className="text-[11px] text-[var(--dim)]">Enter names to permute.</span>}</div>
      </div>
      <div>
        <div className="mono text-[9px] tracking-[0.25em] text-[var(--dim)] mb-1.5">ADDRESS VARIANTS — {addresses.length}</div>
        <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">{addresses.map(a => <span key={a} className="chip">{a}</span>)}</div>
      </div>
      <div>
        <div className="mono text-[9px] tracking-[0.25em] text-[var(--dim)] mb-1.5">WHERE TO SEARCH</div>
        <ul className="space-y-1.5">{targets.map(t => (
          <li key={t.name}><a href={t.url} target="_blank" rel="noreferrer" className="text-[11px] mono text-[var(--cyan)] hover:underline">{t.name} <span className="text-[var(--dim)]">— {t.covers}</span></a></li>
        ))}</ul>
      </div>
      <div className="flex gap-2">
        <button onClick={() => { downloadText('petty-claim-pack.txt', packet()); track('claim_pack_downloaded'); }} className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-[var(--gold)] text-[var(--gold)] py-3 mono text-[10px] tracking-[0.2em] uppercase hover:bg-[rgba(242,193,78,0.1)]"><Download size={13} />Download claim pack (.txt)</button>
        <button onClick={() => { printDocument('Petty — Unclaimed Property Search Pack', packet()); }} aria-label="Print or save as PDF" title="Print / save as PDF" className="w-12 flex items-center justify-center rounded-xl border border-[var(--line2)] text-[var(--dim)] hover:text-[var(--ink)] hover:border-[var(--gold)]"><Printer size={16} /></button>
      </div>
    </section>
  );
}

function Stat({ label, value, hot }: { label: string; value: string; hot?: boolean }) {
  return (
    <div className="rounded-xl border border-[var(--line2)] p-3">
      <div className="mono text-[8px] tracking-[0.22em] text-[var(--dim)]">{label}</div>
      <div className={cx('font-display text-lg mt-1', hot ? 'text-[var(--gold)]' : 'text-[var(--ink)]')}>{value}</div>
    </div>
  );
}

const ROUTES: { id: RouteKind; label: string }[] = [
  { id: 'us_domestic', label: 'US domestic' }, { id: 'us_international_le12', label: 'US intl ≤12h' }, { id: 'us_international_gt12', label: 'US intl >12h' },
  { id: 'eu', label: 'EU departure' }, { id: 'uk', label: 'UK departure' }, { id: 'ca', label: 'Canada (APPR)' }, { id: 'intl', label: 'Other (Montreal only)' },
];

function Luggage() {
  interface ClaimForm {
    route: RouteKind; distanceKm: number; delayHours: number; flightHours: number; arrivalDelayHours: number;
    interimExpensesUsd: number; damaged: boolean; delayed: boolean;
    airline: string; pnr: string; flightNo: string; bagTag: string; passengerName: string; address: string;
    intraCommunity: boolean; apprCause: 'unknown' | 'control' | 'control_safety' | 'outside'; apprCarrier: 'large' | 'small';
  }
  const [f, setF] = useState<ClaimForm>({
    route: 'us_domestic' as RouteKind, distanceKm: 900, delayHours: 13, flightHours: 5, arrivalDelayHours: 0,
    interimExpensesUsd: 140, damaged: false, delayed: true,
    airline: 'Meridian Air', pnr: 'X7KQ2L', flightNo: 'MA 418', bagTag: '0034 882 117', passengerName: '', address: '',
    intraCommunity: false, apprCause: 'unknown', apprCarrier: 'large',
  });
  const upd = (patch: Partial<ClaimForm>) => { setF(prev => ({ ...prev, ...patch })); };
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { setF(prev => ({ ...prev, [k]: e.target.type === 'checkbox' ? (e.target).checked : e.target.type === 'number' ? Number(e.target.value) : e.target.value })); };

  const a = useMemo(() => assessLuggage(f), [f]);
  const letter = () => { downloadText('petty-baggage-demand.txt', luggageLetter(f)); track('letter_downloaded'); };

  return (
    <section className="panel p-5 space-y-4">
      <SectionHeader icon={Plane} kicker="Baggage co-pilot" title="Statutory demand engine" right={<span className="chip chip-cyan">MONTREAL · DOT · EU261 · APPR</span>} />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
        <div className="col-span-2 md:col-span-1"><label className="lbl" htmlFor="rt">Route</label>
          <select id="rt" className="field" value={f.route} onChange={set('route')}>{ROUTES.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}</select></div>
        <div><label className="lbl" htmlFor="dk">Distance km</label><input id="dk" type="number" className="field" value={f.distanceKm} onChange={set('distanceKm')} /></div>
        <div><label className="lbl" htmlFor="dh">Bag delivery delay (h)</label><input id="dh" type="number" className="field" value={f.delayHours} onChange={set('delayHours')} /></div>
        <div><label className="lbl" htmlFor="fh">Flight hours</label><input id="fh" type="number" step="0.5" className="field" value={f.flightHours} onChange={set('flightHours')} /></div>
        <div><label className="lbl" htmlFor="ad">Arrival delay (h)</label><input id="ad" type="number" step="0.5" className="field" value={f.arrivalDelayHours} onChange={set('arrivalDelayHours')} /></div>
        <div><label className="lbl" htmlFor="ie">Interim expenses (US$)</label><input id="ie" type="number" className="field" value={f.interimExpensesUsd} onChange={set('interimExpensesUsd')} /></div>
        {f.route === 'eu' && (
          <label className="col-span-2 md:col-span-3 flex items-center gap-2 text-[12px] text-[var(--dim)]">
            <input type="checkbox" checked={f.intraCommunity} onChange={e => { upd({ intraCommunity: e.target.checked }); }} className="accent-[#F2C14E] h-4 w-4" />
            Intra-Community flight — €400 cap applies to all intra-EU flights over 1,500 km (Art. 7(1)(b))
          </label>
        )}
        {f.route === 'ca' && (
          <>
            <div className="col-span-2 md:col-span-2"><label className="lbl" htmlFor="cause">Disruption cause (APPR gate)</label>
              <select id="cause" className="field" value={f.apprCause} onChange={e => { const v = e.target.value; if (v === 'control' || v === 'control_safety' || v === 'outside' || v === 'unknown') upd({ apprCause: v }); }}>
                <option value="unknown">Unknown — no figure may be demanded</option>
                <option value="control">Within carrier’s control, not safety-related</option>
                <option value="control_safety">Within control — but required for safety</option>
                <option value="outside">Outside carrier’s control</option>
              </select></div>
            <div className="col-span-2 md:col-span-1"><label className="lbl" htmlFor="carrier">Carrier size</label>
              <select id="carrier" className="field" value={f.apprCarrier} onChange={e => { upd({ apprCarrier: e.target.value === 'small' ? 'small' : 'large' }); }}>
                <option value="large">Large (C$400/700/1000)</option>
                <option value="small">Small (C$125/250/500)</option>
              </select></div>
          </>
        )}
        <div className="col-span-2 md:col-span-3 flex gap-4 pt-1">
          <label className="flex items-center gap-2 text-[12px] text-[var(--dim)]"><input type="checkbox" checked={f.damaged} onChange={set('damaged')} className="accent-[#F2C14E] h-4 w-4" />Bag damaged</label>
          <label className="flex items-center gap-2 text-[12px] text-[var(--dim)]"><input type="checkbox" checked={f.delayed} onChange={set('delayed')} className="accent-[#F2C14E] h-4 w-4" />Bag delayed</label>
        </div>
      </div>

      {/* live verdict — announced politely; pops on recompute */}
      <PopVerdict className="rounded-2xl border border-[rgba(242,193,78,0.35)] bg-[rgba(242,193,78,0.06)] p-4" ariaLive="polite">
        <div className="flex items-start gap-2">
          <TriangleAlert size={16} className="text-[var(--gold)] mt-0.5 shrink-0" aria-hidden />
          <p className="font-display text-[15px] text-[#f5e3b3]">{a.headline}</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3">
          <Stat label="DOT FEE REFUND" value={a.feeRefund ? (a.feeRefund.eligible ? `YES @${a.feeRefund.threshold}h` : `NO — needs ${a.feeRefund.threshold}h`) : 'N/A'} hot={!!a.feeRefund?.eligible} />
          <Stat label={a.ukComp ? 'UK261' : 'EU261'} value={a.euComp ? (a.euComp.payable ? `€${a.euComp.euros}` : `€${a.euComp.euros} · <3h`) : a.ukComp ? (a.ukComp.payable ? `£${a.ukComp.pounds}` : `£${a.ukComp.pounds} · <3h`) : 'N/A'} hot={!!(a.euComp?.payable ?? a.ukComp?.payable)} />
          <Stat label={f.apprCarrier === 'small' ? 'APPR (SMALL)' : 'APPR (LARGE)'} value={f.apprCause === 'control' ? (a.apprComp?.cad ? `C$${a.apprComp.cad}` : '<3h') : 'CAUSE FIRST'} hot={!!a.apprComp?.cad} />
          <Stat label="MONTREAL CAP" value={`≈ US$${a.montreal.capUsd}`} />
        </div>
        <p className="mono text-[9px] text-[#e6c87a] mt-2 flex items-center gap-1.5"><TriangleAlert size={10} />{a.montreal.warning}</p>
        <ul className="mt-3 space-y-1.5">{a.checklist.map((c, i) => (
          <li key={i} className="flex items-start gap-2 text-[11px] text-[#c9cddb]"><ListChecks size={11} className="text-[var(--cyan)] mt-0.5 shrink-0" aria-hidden />{c}</li>
        ))}</ul>
      </PopVerdict>

      <div className="grid grid-cols-2 gap-2.5">
        <input className="field" placeholder="Airline" value={f.airline} onChange={set('airline')} aria-label="Airline" />
        <input className="field" placeholder="PNR" value={f.pnr} onChange={set('pnr')} aria-label="PNR" />
        <input className="field" placeholder="Flight no." value={f.flightNo} onChange={set('flightNo')} aria-label="Flight number" />
        <input className="field" placeholder="Bag tag" value={f.bagTag} onChange={set('bagTag')} aria-label="Bag tag" />
        <input className="field col-span-2" placeholder="Passenger name — as on the booking" value={f.passengerName} onChange={set('passengerName')} aria-label="Passenger name" />
        <input className="field col-span-2" placeholder="Postal address for the demand letter" value={f.address} onChange={set('address')} aria-label="Address" />
      </div>
      <div className="flex gap-2">
        <button onClick={letter} className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[var(--gold)] text-black font-bold py-3 mono text-[10px] tracking-[0.2em] uppercase hover:bg-[var(--gold2)]"><FileText size={14} />Generate demand letter (.txt)</button>
        <button onClick={() => { printDocument('Petty — Baggage Demand Letter', luggageLetter(f)); }} aria-label="Print or save as PDF" title="Print / save as PDF" className="w-12 flex items-center justify-center rounded-xl border border-[var(--line2)] text-[var(--dim)] hover:text-[var(--ink)] hover:border-[var(--gold)]"><Printer size={16} /></button>
      </div>
      <p className="mono text-[8px] text-[var(--dim)]">Statutes simplified for triage — DOT 14 CFR § 254.4 &amp; Part 260 · Reg (EC) 261/2004 · UK261 (SI 2019/278) · CTA APPR (SOR/2019-150) · Montreal 1999 (1,519 SDR). SDR rate + cap last verified {SDR_VERIFIED_AT}; re-verify at IMF before filing. EU261 is legislated to change (Reg. (EU) 2026/2202, applies 2027-10-23) — the engine models the text in force today, not tomorrow’s. This template is not legal advice; escalate to DOT/CAA/CTA or small-claims.</p>
    </section>
  );
}

export default function RecoverView({ pack }: { pack: CountryPack }) {
  return (
    <div className="h-full overflow-y-auto pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-6">
      <div className="p-3 sm:p-5 space-y-4">
        <p className="quiet-note max-w-2xl">If you’re here because something went wrong — <strong>breathe.</strong> You are not difficult; the system is. Petty reads the statute twice so you don’t have to, it never files for you, and it never takes a cut of what you recover.</p>
        <div className="grid xl:grid-cols-2 gap-4 items-start">
          <Unclaimed pack={pack} />
          <Luggage />
        </div>
        <TransportDesk />
        <div className="grid xl:grid-cols-2 gap-4 items-start">
          <DepositPacket />
          <WagePacket />
        </div>
        <Clockwatch />
        <SettlementWatchlist />
        <RightsDesk />
        <Matters />
        <Drill />
      </div>
    </div>
  );
}
