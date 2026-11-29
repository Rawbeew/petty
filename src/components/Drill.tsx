/* THE DRILL — one rep a day, pre-loaded with statute. Makes our users smart instead of anxious.
 * Deterministic question of the day + optional practice reps; XP and streaks are on-device only.
 * Not legal advice: a literacy scoreboard. Answers cite the shipped doctrine (ticker/packets). */
import { useState } from 'react';
import { GraduationCap, Check, X, Flame, ChevronRight, Trophy } from 'lucide-react';
import { SectionHeader } from './ui/SectionHeader';
import { cx } from '../lib/ui';
import { DRILL, drillForDay } from '../data/drill';
import { safeGet, safeSet } from '../lib/safeStorage';

const asRecord = (v: unknown): Record<string, unknown> | null => {
  if (typeof v !== 'object' || v === null) return null;
  const out: Record<string, unknown> = {};
  for (const [k, val] of Object.entries(v)) out[k] = val;
  return out;
};
const KEY = 'petty.drill.v1';
interface DrillStats { total: number; correct: number; run: number; bestRun: number }
const readStats = (): DrillStats => {
  const raw = safeGet(KEY);
  if (!raw) return { total: 0, correct: 0, run: 0, bestRun: 0 };
  try {
    const o = asRecord(JSON.parse(raw));
    if (o === null) return { total: 0, correct: 0, run: 0, bestRun: 0 };
    return { total: Number(o['total']) || 0, correct: Number(o['correct']) || 0, run: Number(o['run']) || 0, bestRun: Number(o['bestRun']) || 0 };
  } catch { return { total: 0, correct: 0, run: 0, bestRun: 0 }; }
};

export default function Drill() {
  const [qIndex, setQIndex] = useState<number>(() => drillForDay(new Date()));
  const [picked, setPicked] = useState<number | null>(null);
  const [stats, setStats] = useState<DrillStats>(() => readStats());
  const q = DRILL[qIndex];
  if (!q) return null;
  const answered = picked !== null;
  const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;

  const choose = (i: number) => {
    if (answered) return;
    setPicked(i);
    const ok = i === q.answer;
    const next: DrillStats = { total: stats.total + 1, correct: stats.correct + (ok ? 1 : 0), run: ok ? stats.run + 1 : 0, bestRun: ok ? Math.max(stats.bestRun, stats.run + 1) : stats.bestRun };
    safeSet(KEY, JSON.stringify(next));
    setStats(next);
  };
  const nextRep = () => {
    setPicked(null);
    setQIndex(prev => (prev + 1) % DRILL.length);
  };

  return (
    <section className="panel p-5 space-y-3">
      <SectionHeader icon={GraduationCap} kicker="The Drill — literacy is a weapon" title="Make yourself un-ignorable by your own government."
        right={<span className="chip chip-gold inline-flex items-center gap-1"><Flame size={10} />{stats.run} STREAK</span>} />
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className="mono text-[8px] tracking-[0.25em] text-[var(--dim)] uppercase">{q.lane} · level {q.level} · rep {q.id}</p>
        <p className="mono text-[8px] text-[var(--dim)]">{stats.correct}/{stats.total} correct · {accuracy}% · best {stats.bestRun} <Trophy size={9} className="inline text-[var(--gold)]" /></p>
      </div>
      <p className="text-[13px] text-[var(--ink)] leading-snug">{q.q}</p>
      <div className="space-y-1.5">
        {q.choices.map((c, i) => {
          const isAnswer = i === q.answer;
          const isPicked = i === picked;
          return (
            <button key={i} onClick={() => { choose(i); }} disabled={answered}
              className={cx('w-full flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-[11px] leading-snug transition-colors',
                !answered && 'border-[var(--line2)] text-[#c9cddb] hover:border-[var(--cyan)] hover:text-[var(--ink)]',
                answered && isAnswer && 'border-[var(--green)] text-[var(--green)] bg-[rgba(61,220,151,0.08)]',
                answered && !isAnswer && isPicked && 'border-[#ff8a8a] text-[#ff8a8a] bg-[rgba(255,138,138,0.08)]',
                answered && !isAnswer && !isPicked && 'border-[var(--line)] text-[var(--dim)] opacity-60')}>
              <span className="mono text-[9px] shrink-0 w-5">{String.fromCharCode(65 + i)}.</span>
              <span className="flex-1">{c}</span>
              {answered && isAnswer && <Check size={14} className="shrink-0" />}
              {answered && !isAnswer && isPicked && <X size={14} className="shrink-0" />}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className="rounded-xl border border-[var(--line2)] bg-[var(--panel2)] px-3 py-2 space-y-1.5">
          <p className="mono text-[8px] tracking-[0.2em] text-[var(--gold)] uppercase">{picked === q.answer ? 'Correct — rep banked' : 'Missed — this is why the Clockwatch exists'}</p>
          <p className="text-[11px] text-[#c9cddb] leading-snug">{q.why}</p>
          <button onClick={nextRep} className="mono text-[8.5px] tracking-[0.15em] uppercase text-[var(--cyan)] inline-flex items-center gap-1 hover:text-[var(--ink)]">Next rep <ChevronRight size={11} /></button>
        </div>
      )}
      <p className="mono text-[7px] text-[var(--dim)] opacity-80">One deterministic question daily, from the shipped doctrine. Practice reps count to your lifetime tally; nothing is sent anywhere — your ignorance is your own.</p>
    </section>
  );
}
