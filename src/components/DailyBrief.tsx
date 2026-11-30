/* The Daily Brief — the reason to open this app every day.
 * Deterministic rotation of action prompts with a keep-it-on-this-device streak counter.
 * No network, no accounts, no content of yours. One line of social-justice work per day. */
import { useState } from 'react';
import { Flame, X, ArrowRight, ThumbsUp, Scale } from 'lucide-react';
import { DAILY_BRIEFS } from '../data/dailyBriefs';
import { selectWeightedIndex, recordEngagement, tunedLabel, DEBRIEF_LANE_MAP } from '../lib/bandit';
import { safeGet, safeSet } from '../lib/safeStorage';
import type { ViewId } from '../App';

const STREAK_KEY = 'petty.brief.v1';
const HIDDEN_KEY = 'petty.brief.hidden';
const DEBRIEF_KEY = 'petty.debrief.v1';
type Lane = 'money' | 'health' | 'home' | 'other';
interface Debrief { totals: Record<Lane, number>; fineLast: string; last: string }
const LANE_CHIPS: { id: Lane; label: string }[] = [
  { id: 'money', label: 'Money & banks' },
  { id: 'health', label: 'Health' },
  { id: 'home', label: 'Home & utilities' },
  { id: 'other', label: 'Something else' },
];
const readDebrief = (): Debrief => {
  const fallback: Debrief = { totals: { money: 0, health: 0, home: 0, other: 0 }, fineLast: '', last: '' };
  const raw = safeGet(DEBRIEF_KEY);
  if (!raw) return fallback;
  const o = asRecord(JSON.parse(raw));
  if (o === null) return fallback;
  const t = asRecord(o['totals']);
  return {
    totals: { money: Number(t?.['money']) || 0, health: Number(t?.['health']) || 0, home: Number(t?.['home']) || 0, other: Number(t?.['other']) || 0 },
    fineLast: typeof o['fineLast'] === 'string' ? o['fineLast'] : '',
    last: typeof o['last'] === 'string' ? o['last'] : '',
  };
};
const persistDebrief = (d: Debrief): void => { safeSet(DEBRIEF_KEY, JSON.stringify(d)); };
interface Streak { total: number; run: number; last: string }
const todayISO = (): string => new Date().toISOString().slice(0, 10);
const yesterdayISO = (): string => { const d = new Date(); d.setDate(d.getDate() - 1); return d.toISOString().slice(0, 10); };

const asRecord = (v: unknown): Record<string, unknown> | null => {
  if (typeof v !== 'object' || v === null) return null;
  const out: Record<string, unknown> = {};
  for (const [k, val] of Object.entries(v)) out[k] = val;
  return out;
};
const readStreak = (): Streak => {
  const raw = safeGet(STREAK_KEY);
  if (!raw) return { total: 0, run: 0, last: '' };
  try {
    const o = asRecord(JSON.parse(raw));
    if (o === null) return { total: 0, run: 0, last: '' };
    const last = o['last'];
    return { total: Number(o['total']) || 0, run: Number(o['run']) || 0, last: typeof last === 'string' ? last : '' };
  } catch { return { total: 0, run: 0, last: '' }; }
};

export default function DailyBrief({ onGo }: { onGo: (v: ViewId) => void }) {
  const [hidden, setHidden] = useState<boolean>(() => safeGet(HIDDEN_KEY) === todayISO());
  const [debrief, setDebrief] = useState<Debrief>(() => readDebrief());
  const tapLane = (id: Lane) => {
    setDebrief(prev => {
      const next: Debrief = { ...prev, totals: { ...prev.totals, [id]: prev.totals[id] + 1 }, last: todayISO() };
      persistDebrief(next);
      return next;
    });
    for (const lane of DEBRIEF_LANE_MAP[id]) recordEngagement(lane, 0.5);
  };
  const tapFine = () => {
    setDebrief(prev => { const next: Debrief = { ...prev, fineLast: todayISO(), last: todayISO() }; persistDebrief(next); return next; });
  };
  const hotLane = LANE_CHIPS.find(c => debrief.totals[c.id] >= 2);
  /* Bump the daily counter in the initializer (runs once per mount), like the other on-device stores. No effect needed. */
  const [streak] = useState<Streak>(() => {
    const s = readStreak();
    const t = todayISO();
    if (s.last === t) return s;
    const next: Streak = s.last === yesterdayISO() ? { total: s.total + 1, run: s.run + 1, last: t } : { total: s.total + 1, run: 1, last: t };
    safeSet(STREAK_KEY, JSON.stringify(next));
    return next;
  });
  /* Adaptive, deterministic-given-weights: same day + same taps = same brief. */
  const briefCandidate = DAILY_BRIEFS[selectWeightedIndex(new Date(), DAILY_BRIEFS)];
  const tuned = tunedLabel();

  if (hidden) return null;
  if (briefCandidate === undefined) return null; /* defensive — rotation always lands in bounds */
  const brief = briefCandidate;
  return (
    <div className="relative z-10 flex flex-col border-b border-[rgba(242,193,78,0.2)] bg-[rgba(242,193,78,0.05)] px-4 py-1.5" role="complementary" aria-label="The Daily Brief">
      <div className="flex items-center justify-center gap-3">
        <Flame size={12} className="text-[var(--gold)] shrink-0" aria-hidden />
        <p className="mono text-[9px] text-[var(--dim)] truncate min-w-0 flex-1 text-center"><span className="text-[var(--gold)] tracking-[0.2em]">DAY {Math.max(streak.total, 1)} · {brief.day} — </span>{brief.line}</p>
        <button onClick={() => { recordEngagement(brief.day); onGo(brief.target); }} className="mono text-[8.5px] tracking-[0.15em] uppercase text-[var(--cyan)] hover:text-[var(--ink)] inline-flex items-center gap-1 shrink-0">{brief.action} <ArrowRight size={11} /></button>
      {tuned !== null && <span className="mono text-[7px] text-[var(--gold)] opacity-70 shrink-0 hidden md:inline">{tuned}</span>}
        <button onClick={() => { safeSet(HIDDEN_KEY, todayISO()); setHidden(true); }} aria-label="Hide today's brief" className="text-[var(--dim)] hover:text-[var(--ink)] shrink-0"><X size={12} /></button>
      </div>
      {/* “After breakfast, how was service?” — a two-second log that compounds into your service-quality ledger. Local only; nothing is surveyed out of you. */}
      <div className="flex items-center justify-center gap-1.5 sm:gap-2 mt-1.5 pt-1.5 border-t border-[rgba(242,193,78,0.12)] flex-wrap">
        <span className="mono text-[7px] tracking-[0.2em] text-[var(--dim)] shrink-0">HOW WAS SERVICE YESTERDAY?</span>
        {debrief.fineLast === todayISO() ? (
          <span className="mono text-[8px] text-[var(--green)] inline-flex items-center gap-1"><ThumbsUp size={10} /> Logged fine. Keep receipts anyway.</span>
        ) : (
          <>
            <button onClick={tapFine} className="rounded-full border border-[var(--line2)] text-[var(--green)] px-2 py-0.5 mono text-[8px] hover:border-[var(--green)] transition-colors">All fine</button>
            {LANE_CHIPS.map(c => (
              <button key={c.id} onClick={() => { tapLane(c.id); }} className="rounded-full border border-[var(--line2)] text-[var(--dim)] px-2 py-0.5 mono text-[8px] hover:border-[var(--gold)] hover:text-[var(--gold)] transition-colors">{c.label}{debrief.totals[c.id] > 0 ? ` · ${debrief.totals[c.id]}` : ''}</button>
            ))}
          </>
        )}
        {hotLane !== undefined && debrief.fineLast !== todayISO() && (
          <button onClick={() => { onGo('recover'); }} className="mono text-[8px] text-[var(--gold)] inline-flex items-center gap-1 shrink-0 hover:text-[var(--ink)]"><Scale size={10} />That’s a pattern — open the right desk →</button>
        )}
      </div>
    </div>
  );
}
