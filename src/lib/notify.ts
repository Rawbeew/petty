/* Petty — quiet pings. Push notifications that earn their badge or stay silent.
 * Doctrine (owner, 2026-11-29): quality over quantity. Default: OFF. Budget: at most ONE
 * reminder per local day and TWO per local week, only for clocks due within a day or overdue —
 * nothing else, ever. Quiet hours 21:00–07:00 device time. One tap pauses everything.
 * No tracking pixels, no content transmission: the reminder is composed on-device from your own
 * clockwatch data and is shown by this browser only. When a push service is connected later, the
 * same message will arrive via service worker — the doctrine does not change. */
import { safeGet, safeSet } from './safeStorage';
import { loadReminders, daysUntilDue } from './reminders';

const KEY = 'petty.notify.v1';
export interface NotifyPrefs {
  pausedAll: boolean;
  clockReminders: boolean;
  lastFireDay: string | null;
  weekKey: string;
  weekCount: number;
}
const todayLocal = (): string => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
export const isoWeekKey = (d: Date): string => {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
};
const DEFAULTS: NotifyPrefs = { pausedAll: false, clockReminders: false, lastFireDay: null, weekKey: isoWeekKey(new Date()), weekCount: 0 };
const asPrefs = (v: unknown): NotifyPrefs => {
  if (typeof v !== 'object' || v === null) return { ...DEFAULTS };
  const o: Record<string, unknown> = Object.fromEntries(Object.entries(v));
  return {
    pausedAll: o['pausedAll'] === true,
    clockReminders: o['clockReminders'] === true,
    lastFireDay: typeof o['lastFireDay'] === 'string' ? o['lastFireDay'] : null,
    weekKey: typeof o['weekKey'] === 'string' ? o['weekKey'] : isoWeekKey(new Date()),
    weekCount: typeof o['weekCount'] === 'number' ? o['weekCount'] : 0,
  };
};
export const readNotifyPrefs = (): NotifyPrefs => {
  const raw = safeGet(KEY);
  if (!raw) return { ...DEFAULTS };
  try { return asPrefs(JSON.parse(raw)); } catch { return { ...DEFAULTS }; }
};
const writeNotifyPrefs = (p: NotifyPrefs): boolean => safeSet(KEY, JSON.stringify(p));
export const setNotifyPref = (patch: Partial<Pick<NotifyPrefs, 'pausedAll' | 'clockReminders'>>): NotifyPrefs => {
  const merged = { ...readNotifyPrefs(), ...patch };
  writeNotifyPrefs(merged);
  return merged;
};
export const notificationSupported = (): boolean =>
  typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator;
export const notificationPermission = (): NotificationPermission | 'unsupported' =>
  notificationSupported() ? Notification.permission : 'unsupported';
export const requestNotifyPermission = async (): Promise<NotificationPermission | 'unsupported'> => {
  if (!notificationSupported()) return 'unsupported';
  try { return await Notification.requestPermission(); } catch { return Notification.permission; }
};
/** The budget check every fire path must pass. Pure, testable. */
export const fireAllowed = (p: NotifyPrefs, now = new Date()): { ok: boolean; reason?: string } => {
  if (p.pausedAll) return { ok: false, reason: 'paused' };
  if (!notificationSupported()) return { ok: false, reason: 'unsupported' };
  if (Notification.permission !== 'granted') return { ok: false, reason: 'no-permission' };
  const h = now.getHours();
  if (h >= 21 || h < 7) return { ok: false, reason: 'quiet-hours' };
  const today = todayLocal();
  if (p.lastFireDay === today) return { ok: false, reason: 'already-fired-today' };
  const week = isoWeekKey(now);
  const weekCount = p.weekKey === week ? p.weekCount : 0;
  if (weekCount >= 2) return { ok: false, reason: 'weekly-budget-spent' };
  return { ok: true };
};
/** Fire at most one clock reminder (the most urgent overdue / due-tomorrow). Returns why not. */
export const fireClockReminderIfDue = async (): Promise<{ fired: boolean; reason?: string }> => {
  const prefs = readNotifyPrefs();
  if (!prefs.clockReminders) return { fired: false, reason: 'category-off' };
  const gate = fireAllowed(prefs);
  if (!gate.ok) return { fired: false, ...(gate.reason ? { reason: gate.reason } : {}) };
  const due = loadReminders()
    .filter(r => !r.done)
    .map(r => ({ r, days: daysUntilDue(r.dueAt) }))
    .filter(x => Number.isFinite(x.days) && x.days <= 1)
    .sort((a, b) => a.days - b.days)[0];
  if (due === undefined) return { fired: false, reason: 'nothing-due' };
  const days = due.days;
  const title = `Petty — a clock needs you`;
  const body = days < 0 ? `Overdue by ${-days} day${-days === 1 ? '' : 's'}: ${due.r.title.slice(0, 90)}`
    : days === 0 ? `Due today: ${due.r.title.slice(0, 95)}`
    : `Due tomorrow: ${due.r.title.slice(0, 95)}`;
  try {
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
    if (reg) await reg.showNotification(title, { body, icon: '/icon-192.png', badge: '/icon-192.png', tag: 'petty-clock', requireInteraction: false });
    else new Notification(title, { body, icon: '/icon-192.png' });
  } catch { return { fired: false, reason: 'show-failed' }; }
  const week = isoWeekKey(new Date());
  writeNotifyPrefs({
    ...prefs,
    lastFireDay: todayLocal(),
    weekKey: week,
    weekCount: (prefs.weekKey === week ? prefs.weekCount : 0) + 1,
  });
  return { fired: true };
};
/** Manual test fire from the panel — ignores budget & quiet hours, never fires without permission. */
export const previewQuietPing = async (): Promise<{ ok: boolean; reason?: string }> => {
  if (!notificationSupported()) return { ok: false, reason: 'unsupported' };
  if (Notification.permission !== 'granted') return { ok: false, reason: 'no-permission' };
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    const payload = { body: 'Test ping — this is what a quiet, earned reminder feels like.', icon: '/icon-192.png', tag: 'petty-test' };
    if (reg) await reg.showNotification('Petty — quiet ping preview', payload);
    else new Notification('Petty — quiet ping preview', payload);
    return { ok: true };
  } catch { return { ok: false, reason: 'show-failed' }; }
};
