/* Petty — matter tracker: one complaint, followed from filing to resolution.
 * Local-first (safeStorage, text-only). Optional E2EE vault sync rides the same
 * AES-256-GCM envelope pattern as clockwatch_entries; routing date stored in
 * plaintext is ONLY the expected follow-up date (disclosed in Terms).
 * Deterministic, no network, no LLM. Photos stay in IndexedDB (scope 'case'). */
import { safeGet, safeSet } from './safeStorage';
import { addReminder, loadReminders } from './reminders';

export type MatterStatus = 'open' | 'filed' | 'awaiting' | 'response' | 'resolved' | 'escalated' | 'closed';
export const MATTER_STATUSES: MatterStatus[] = ['open', 'filed', 'awaiting', 'response', 'resolved', 'escalated', 'closed'];

export interface MatterEvent { at: string; label: string; }
export interface Matter {
  id: string; createdAt: string; updatedAt: string;
  market: string; division?: string;
  issueId: string; issueLabel: string;
  business: string; date: string; what: string; amount: string;
  status: MatterStatus;
  referenceNo?: string;
  filedAt?: string | null;             /* ISO date YYYY-MM-DD */
  expectedResponseAt?: string | null;  /* ISO date YYYY-MM-DD — the follow-up clock */
  outcome?: string;
  recoveryAmount?: string;             /* free text incl. currency symbol, e.g. "₦150,000" */
  events: MatterEvent[];
}

export interface MatterInput {
  market: string; division?: string; issueId: string; issueLabel: string;
  business: string; date: string; what: string; amount: string;
}

const KEY = 'petty.matters.v1';
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const newId = (): string => {
  try { return crypto.randomUUID(); } catch { return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`; }
};
const now = () => new Date().toISOString();
const isStatus = (v: unknown): v is MatterStatus => typeof v === 'string' && (MATTER_STATUSES as string[]).includes(v);
const str = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);
const field = (obj: object, key: string): unknown => Reflect.get(obj, key) as unknown;
const strArr = (v: unknown): MatterEvent[] => {
  if (!Array.isArray(v)) return [];
  const out: MatterEvent[] = [];
  for (const e of v as unknown[]) {
    if (typeof e !== 'object' || e === null) continue;
    const at = str(field(e, 'at')); const label = str(field(e, 'label'));
    if (at && label) out.push({ at, label });
  }
  return out;
};

export const isMatter = (v: unknown): v is Matter => {
  if (typeof v !== 'object' || v === null) return false;
  if (typeof field(v, 'id') !== 'string' || typeof field(v, 'createdAt') !== 'string' || typeof field(v, 'updatedAt') !== 'string') return false;
  if (typeof field(v, 'market') !== 'string' || typeof field(v, 'issueId') !== 'string' || typeof field(v, 'issueLabel') !== 'string') return false;
  if (typeof field(v, 'business') !== 'string' || typeof field(v, 'what') !== 'string') return false;
  return isStatus(field(v, 'status'));
};

const readAll = (): Matter[] => {
  const raw = safeGet(KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as unknown[]).filter(isMatter).map(m => {
      const ref = str(field(m, 'referenceNo')); const outcome = str(field(m, 'outcome'));
      const rec = str(field(m, 'recoveryAmount')); const div = str(field(m, 'division'));
      return {
        ...m,
        events: strArr(field(m, 'events')),
        ...(div !== undefined ? { division: div } : {}),
        amount: str(field(m, 'amount')) ?? '',
        ...(ref !== undefined ? { referenceNo: ref } : {}),
        filedAt: str(field(m, 'filedAt')) ?? null,
        expectedResponseAt: str(field(m, 'expectedResponseAt')) ?? null,
        ...(outcome !== undefined ? { outcome } : {}),
        ...(rec !== undefined ? { recoveryAmount: rec } : {}),
      };
    });
  } catch { return []; }
};
const writeAll = (list: Matter[]): boolean => safeSet(KEY, JSON.stringify(list));

export const listMatters = (): Matter[] =>
  [...readAll()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
export const getMatter = (id: string): Matter | null => readAll().find(m => m.id === id) ?? null;

const addEvent = (m: Matter, label: string): Matter =>
  ({ ...m, events: [...m.events, { at: now(), label }], updatedAt: now() });

export const createMatter = (input: MatterInput): Matter => {
  const ts = now();
  const m: Matter = {
    id: newId(), createdAt: ts, updatedAt: ts,
    market: input.market, ...(input.division ? { division: input.division } : {}),
    issueId: input.issueId, issueLabel: input.issueLabel,
    business: input.business.trim(), date: input.date, what: input.what.trim(), amount: input.amount.trim(),
    status: 'open', referenceNo: '', filedAt: null, expectedResponseAt: null, outcome: '', recoveryAmount: '',
    events: [{ at: ts, label: 'Matter opened — letter ready in the desk' }],
  };
  writeAll([...readAll(), m]);
  return m;
};

const patch = (id: string, fn: (m: Matter) => Matter): Matter | null => {
  const all = readAll();
  const existing = all.find(m => m.id === id);
  if (!existing) return null;
  const next = fn(existing);
  const updated = { ...next, updatedAt: now() };
  writeAll(all.map(m => (m.id === id ? updated : m)));
  return updated;
};

/** Generic field update; pass `event` to append a labelled event. */
export const updateMatter = (id: string, fields: Partial<Omit<Matter, 'id' | 'createdAt' | 'events' | 'updatedAt'>>, event?: string): Matter | null =>
  patch(id, m => {
    let next: Matter = { ...m, ...fields };
    if (event) next = addEvent(next, event);
    return next;
  });

export const setStatus = (id: string, status: MatterStatus, fields: Partial<Matter> = {}, event?: string): Matter | null =>
  updateMatter(id, { ...fields, status }, event ?? `Status → ${status}`);

export const markFiled = (id: string, referenceNo: string, expectedResponseAt: string | null): Matter | null => {
  const today = new Date().toISOString().slice(0, 10);
  const m = setStatus(id, 'filed', { filedAt: today, ...(referenceNo.trim() ? { referenceNo: referenceNo.trim() } : {}), expectedResponseAt }, `Filed${referenceNo.trim() ? ` — ref ${referenceNo.trim()}` : ''}`);
  if (m && expectedResponseAt && ISO_DATE.test(expectedResponseAt)) {
    const title = `Follow up: ${m.business || m.issueLabel} (${m.market}) — statutory/portal window`;
    const dupe = loadReminders().some(r => r.source === 'complaint' && r.dueAt === expectedResponseAt && !r.done && r.title === title);
    if (!dupe) addReminder(title, expectedResponseAt, 'complaint');
  }
  return m;
};

export const markResolved = (id: string, recoveryAmount: string, outcome: string): Matter | null =>
  setStatus(id, 'resolved',
    { ...(recoveryAmount.trim() ? { recoveryAmount: recoveryAmount.trim() } : {}), ...(outcome.trim() ? { outcome: outcome.trim() } : {}) },
    recoveryAmount.trim() ? `Resolved — recovered ${recoveryAmount.trim()}` : 'Resolved');

export const removeMatter = (id: string): boolean => {
  const all = readAll();
  const next = all.filter(m => m.id !== id);
  if (next.length === all.length) return false;
  return writeAll(next);
};
export const clearResolved = (): Matter[] => { const next = readAll().filter(m => m.status !== 'resolved' && m.status !== 'closed'); writeAll(next); return next; };

/* ---------- recovery tally ---------- */
const SYMBOL: Record<string, string> = { '$': 'USD', '€': 'EUR', '£': 'GBP', '₦': 'NGN', '¥': 'JPY', '₹': 'INR', 'R': 'ZAR', 'GH₵': 'GHS', 'C$': 'CAD', 'A$': 'AUD' };
const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SYMBOL_RE = new RegExp(`^(${Object.keys(SYMBOL).map(escapeRe).join('|')}|USD|EUR|GBP|NGN|JPY|INR|ZAR|CAD|AUD|N)?\\s*([0-9]{1,3}(?:,[0-9]{3})*|[0-9]+)(?:\\.([0-9]{1,2}))?\\s*([A-Za-z]{0,4})?$`);
export interface RecoverySlice { currency: string; amount: number; }
export const parseRecoveryAmount = (raw: string): RecoverySlice | null => {
  const t = raw.trim();
  if (!t) return null;
  const m = SYMBOL_RE.exec(t);
  if (!m) return null;
  const [, sym = '', intPart = '0', frac = '', word = ''] = m;
  const num = Number(intPart.replace(/,/g, '') + (frac ? `.${frac}` : ''));
  if (!Number.isFinite(num)) return null;
  const upper = word.toUpperCase();
  const known = ['USD', 'EUR', 'GBP', 'NGN', 'JPY', 'INR', 'ZAR', 'CAD', 'AUD'].includes(upper) ? upper : null;
  const symHit = SYMBOL[sym] ?? (sym === 'N' ? 'NGN' : null);
  const currency: string | null =
    (upper === 'N' || upper === 'NAIRA') ? 'NGN'
    : known ?? symHit ?? (sym === '' && word === '' ? '—' : null);
  if (currency === null) return null; /* unknown trailing text (e.g. "1.5m") — do not guess */
  return { currency, amount: num };
};
export const tallyRecoveries = (list: Matter[]): { resolved: number; slices: RecoverySlice[]; untracked: number } => {
  const resolved = list.filter(m => m.status === 'resolved');
  const buckets = new Map<string, number>();
  let untracked = 0;
  for (const m of resolved) {
    if (!m.recoveryAmount) { untracked += 1; continue; }
    const parsed = parseRecoveryAmount(m.recoveryAmount);
    if (!parsed) { untracked += 1; continue; }
    buckets.set(parsed.currency, (buckets.get(parsed.currency) ?? 0) + parsed.amount);
  }
  return { resolved: resolved.length, slices: [...buckets.entries()].map(([currency, amount]) => ({ currency, amount })).sort((a, b) => b.amount - a.amount), untracked };
};

/* ---------- E2EE sync payload (used by sync.ts; pure for tests) ---------- */
export interface MatterPayload {
  market: string; division?: string; issueId: string; issueLabel: string;
  business: string; date: string; what: string; amount: string; status: MatterStatus;
  referenceNo?: string; filedAt?: string | null; expectedResponseAt?: string | null;
  outcome?: string; recoveryAmount?: string; createdAt: string; updatedAt: string; events: MatterEvent[];
}
export const toSyncPayload = (m: Matter): MatterPayload => {
  const p: MatterPayload = {
    market: m.market, ...(m.division ? { division: m.division } : {}),
    issueId: m.issueId, issueLabel: m.issueLabel,
    business: m.business, date: m.date, what: m.what, amount: m.amount, status: m.status,
    ...(m.referenceNo ? { referenceNo: m.referenceNo } : {}),
    filedAt: m.filedAt ?? null, expectedResponseAt: m.expectedResponseAt ?? null,
    ...(m.outcome ? { outcome: m.outcome } : {}),
    ...(m.recoveryAmount ? { recoveryAmount: m.recoveryAmount } : {}),
    createdAt: m.createdAt, updatedAt: m.updatedAt, events: m.events,
  };
  return p;
};
/** Rebuild a Matter from a decrypted payload; id + routing dates handled by the caller (row level). */
export const fromSyncPayload = (id: string, value: unknown): Matter | null => {
  if (typeof value !== 'object' || value === null) return null;
  const market = str(field(value, 'market')); const issueId = str(field(value, 'issueId')); const issueLabel = str(field(value, 'issueLabel'));
  const business = str(field(value, 'business')); const what = str(field(value, 'what')); const createdAt = str(field(value, 'createdAt')); const updatedAt = str(field(value, 'updatedAt'));
  if (!market || !issueId || !issueLabel || business === undefined || what === undefined || !createdAt || !updatedAt) return null;
  if (!isStatus(field(value, 'status'))) return null;
  const exp = str(field(value, 'expectedResponseAt'));
  const filed = str(field(value, 'filedAt'));
  const div = str(field(value, 'division'));
  const ref = str(field(value, 'referenceNo'));
  const outcome = str(field(value, 'outcome'));
  const rec = str(field(value, 'recoveryAmount'));
  const status = field(value, 'status');
  if (!isStatus(status)) return null;
  return {
    id, createdAt, updatedAt,
    market, ...(div !== undefined ? { division: div } : {}),
    issueId, issueLabel, business,
    date: str(field(value, 'date')) ?? '', what, amount: str(field(value, 'amount')) ?? '',
    status,
    ...(ref !== undefined ? { referenceNo: ref } : {}),
    filedAt: filed ?? null,
    expectedResponseAt: exp ?? null,
    ...(outcome !== undefined ? { outcome } : {}),
    ...(rec !== undefined ? { recoveryAmount: rec } : {}),
    events: strArr(field(value, 'events')),
  };
};
/** Local write for a pulled matter (last-write-wins by updatedAt). */
export const upsertMatter = (m: Matter): boolean => {
  if (!isMatter(m)) return false;
  if (m.expectedResponseAt && !ISO_DATE.test(m.expectedResponseAt)) return false;
  if (m.filedAt && !ISO_DATE.test(m.filedAt)) return false;
  const all = readAll();
  const i = all.findIndex(x => x.id === m.id);
  if (i >= 0) all[i] = m; else all.push(m);
  return writeAll(all);
};
export const matterRoutingDate = (m: Matter): string | null => {
  if (m.expectedResponseAt && ISO_DATE.test(m.expectedResponseAt)) return m.expectedResponseAt;
  const d = m.createdAt.slice(0, 10);
  return ISO_DATE.test(d) ? d : null;
};
