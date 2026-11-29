/* The Daily Brief — the reason to open this app every day.
 * Deterministic rotation of action prompts with a keep-it-on-this-device streak counter.
 * No network, no accounts, no content of yours. One line of social-justice work per day. */
import { useState } from 'react';
import { Flame, X, ArrowRight } from 'lucide-react';
import { briefForDate } from '../data/dailyBriefs';
import { safeGet, safeSet } from '../lib/safeStorage';
import type { ViewId } from '../App';

const STREAK_KEY = 'petty.brief.v1';
const HIDDEN_KEY = 'petty.brief.hidden';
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
  /* Bump the daily counter in the initializer (runs once per mount), like the other on-device stores. No effect needed. */
  const [streak] = useState<Streak>(() => {
    const s = readStreak();
    const t = todayISO();
    if (s.last === t) return s;
    const next: Streak = s.last === yesterdayISO() ? { total: s.total + 1, run: s.run + 1, last: t } : { total: s.total + 1, run: 1, last: t };
    safeSet(STREAK_KEY, JSON.stringify(next));
    return next;
  });
  const brief = briefForDate(new Date());

  if (hidden) return null;
  return (
    <div className="relative z-10 flex items-center justify-center gap-3 border-b border-[rgba(242,193,78,0.2)] bg-[rgba(242,193,78,0.05)] px-4 py-1.5" role="complementary" aria-label="The Daily Brief">
      <Flame size={12} className="text-[var(--gold)] shrink-0" aria-hidden />
      <p className="mono text-[9px] text-[var(--dim)] truncate"><span className="text-[var(--gold)] tracking-[0.2em]">DAY {Math.max(streak.total, 1)} · {brief.day} — </span>{brief.line}</p>
      <button onClick={() => { onGo(brief.target); }} className="mono text-[8.5px] tracking-[0.15em] uppercase text-[var(--cyan)] hover:text-[var(--ink)] inline-flex items-center gap-1 shrink-0">{brief.action} <ArrowRight size={11} /></button>
      <button onClick={() => { safeSet(HIDDEN_KEY, todayISO()); setHidden(true); }} aria-label="Hide today's brief" className="text-[var(--dim)] hover:text-[var(--ink)] shrink-0"><X size={12} /></button>
    </div>
  );
}
