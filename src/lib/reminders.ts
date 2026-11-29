/* Petty — on-device clockwatch. Deadline reminders, local-first: NO push, NO notifications.
 * Optional account sync (E2EE) moves ciphertext of deadlines only; the plaintext title never leaves this device.
 * Text only (localStorage via safeStorage). Honestly labeled: this list does not notify;
 * it is checked by the human it belongs to. */
import { safeGet, safeSet } from './safeStorage';

export type ReminderSource = 'deposit' | 'complaint' | 'manual';
export interface Reminder {
  id: string; title: string; dueAt: string; /* ISO date YYYY-MM-DD */
  source: ReminderSource; done: boolean; createdAt: string;
}

const KEY = 'petty.reminders.v1';
const STATS_KEY = 'petty.clock.stats.v1';
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/* Lifetime record — never decremented, never auto-cleared. This device remembers the fight:
   how many clocks were watched, how many were beaten (marked done), how many the human
   deleted by hand. No bulk path deletes completed clocks; clearing site data is the only erase. */
export interface ClockStats { watched: number; beaten: number; deleted: number }
const readStats = (): ClockStats => {
  const raw = safeGet(STATS_KEY);
  if (!raw) return { watched: 0, beaten: 0, deleted: 0 };
  try {
    const o = asRecord(JSON.parse(raw));
    if (o === null) return { watched: 0, beaten: 0, deleted: 0 };
    return { watched: Number(o['watched']) || 0, beaten: Number(o['beaten']) || 0, deleted: Number(o['deleted']) || 0 };
  } catch { return { watched: 0, beaten: 0, deleted: 0 }; }
};
const asRecord = (v: unknown): Record<string, unknown> | null => {
  if (typeof v !== 'object' || v === null) return null;
  const out: Record<string, unknown> = {};
  for (const [k, val] of Object.entries(v)) out[k] = val;
  return out;
};
export const getClockStats = (): ClockStats => readStats();
const bumpStats = (kind: keyof ClockStats): void => {
  const s = readStats();
  s[kind] += 1;
  safeSet(STATS_KEY, JSON.stringify(s));
};

/* same-bundle listener registry — no DOM, no window, works in tests too */
type Listener = () => void;
const listeners = new Set<Listener>();
export const subscribeReminders = (fn: Listener): (() => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const emit = () => { for (const l of [...listeners]) l(); };

const newId = (): string => {
  try { return crypto.randomUUID(); } catch { return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`; }
};

const isReminder = (v: unknown): v is Reminder => {
  if (typeof v !== 'object' || v === null) return false;
  if (!('id' in v) || !('title' in v) || !('dueAt' in v) || !('source' in v) || !('done' in v) || !('createdAt' in v)) return false;
  return typeof v.id === 'string' && typeof v.title === 'string' && typeof v.dueAt === 'string' && ISO_DATE.test(v.dueAt) && typeof v.createdAt === 'string' && (v.source === 'deposit' || v.source === 'complaint' || v.source === 'manual') && typeof v.done === 'boolean';
};

export const loadReminders = (): Reminder[] => {
  const raw = safeGet(KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isReminder) : [];
  } catch { return []; }
};

const persist = (list: Reminder[]): boolean => {
  const ok = safeSet(KEY, JSON.stringify(list));
  if (ok) emit();
  return ok;
};

export const addReminder = (title: string, dueAt: string, source: ReminderSource = 'manual'): Reminder | null => {
  if (!title.trim() || !ISO_DATE.test(dueAt)) return null;
  const r: Reminder = { id: newId(), title: title.trim(), dueAt, source, done: false, createdAt: new Date().toISOString() };
  if (!persist([...loadReminders(), r])) return null;
  bumpStats('watched');
  return r;
};
/* Idempotent by id — used by account sync pulls; validates like addReminder. */
export const upsertReminder = (r: Reminder): boolean => {
  if (!isReminder(r)) return false;
  const rest = loadReminders().filter(x => x.id !== r.id);
  return persist([...rest, r]);
};

export const toggleReminder = (id: string): Reminder[] => { const cur = loadReminders(); const target = cur.find(r => r.id === id); const next = cur.map(r => (r.id === id ? { ...r, done: !r.done } : r)); persist(next); if (target && !target.done) bumpStats('beaten'); return next; };
export const removeReminder = (id: string): Reminder[] => { const next = loadReminders().filter(r => r.id !== id); if (next.length !== loadReminders().length) bumpStats('deleted'); persist(next); return next; };
/* No bulk "clear completed" exists on purpose — the record of what you filed, chased and beaten
   is evidence of your advocacy. Completed clocks are kept, dimmed. Delete a row only by hand. */

/* whole-day difference vs today (local midnight); negative = overdue */
export const daysUntilDue = (dueAt: string, now: Date = new Date()): number => {
  const parts = dueAt.split('-').map(Number);
  const y = parts[0] ?? 1970, m = parts[1] ?? 1, d = parts[2] ?? 1;
  const due = Date.UTC(y, m - 1, d);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((due - today) / 86_400_000);
};

export const sortedByDue = (list: Reminder[]): Reminder[] =>
  [...list].sort((a, b) => a.dueAt.localeCompare(b.dueAt) || a.createdAt.localeCompare(b.createdAt));
