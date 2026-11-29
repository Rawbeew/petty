/* QuietPings — the panel behind opt-in push. Doctrine (2026-11-29): quality over quantity.
 * Default OFF · at most 2 pings/week · one per local day · quiet hours 21:00–07:00 device time ·
 * one tap pauses all. Composed on-device from your own clockwatch data — transmits nothing. */
import { useState } from 'react';
import { Bell, BellRing, BellOff, ShieldCheck } from 'lucide-react';
import {
  readNotifyPrefs, setNotifyPref, notificationPermission, notificationSupported,
  requestNotifyPermission, previewQuietPing,
} from '../lib/notify';
import { cx } from '../lib/ui';

export default function QuietPings() {
  const [prefs, setPrefs] = useState(readNotifyPrefs);
  const [perm, setPerm] = useState<NotificationPermission | 'unsupported'>(() => notificationPermission());
  const [note, setNote] = useState<string | null>(null);
  const supported = notificationSupported();
  const sync = () => { setPrefs(readNotifyPrefs()); setPerm(notificationPermission()); };
  const enable = () => {
    void requestNotifyPermission().then(p => {
      setPerm(p);
      if (p === 'granted') { setNotifyPref({ clockReminders: true }); setNote('On — and already frugal: at most two pings a week, quiet hours respected, never on load.'); }
      else if (p === 'denied') setNote('Permission denied — nothing will ping. Re-enable it in your browser’s site settings whenever you want.');
      else setNote('Notifications are not available on this device — the clockwatch list still works.');
      sync();
    });
  };
  const toggleClock = () => { setNotifyPref({ clockReminders: !prefs.clockReminders }); sync(); };
  const togglePause = () => { setNotifyPref({ pausedAll: !prefs.pausedAll }); setNote(!prefs.pausedAll ? 'Paused. One switch back on, zero ceremony.' : 'Unpaused — still budgeted at two a week.'); sync(); };
  const test = () => { void previewQuietPing().then(r => { if (!r.ok) setNote(r.reason === 'no-permission' ? 'Permission not granted — nothing to preview.' : 'This device cannot show a notification.'); sync(); }); };
  const weekBudget = prefs.weekCount;
  return (
    <section className="panel p-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(242,193,78,0.12)] text-[var(--gold)]">{prefs.pausedAll ? <BellOff size={16} /> : prefs.clockReminders && perm === 'granted' ? <BellRing size={16} /> : <Bell size={16} />}</div>
          <div>
            <div className="mono text-[9px] tracking-[0.3em] text-[var(--gold)]">QUIET PINGS — PUSH THAT EARNS ITS BADGE</div>
            <h2 className="font-display text-base mt-0.5">One honest ping. Never a campaign.</h2>
          </div>
        </div>
        <span className="mono text-[9px] text-[var(--dim)]">{supported ? `BUDGET ${weekBudget}/2 THIS WEEK` : 'UNSUPPORTED HERE'}</span>
      </div>
      <p className="text-[11px] text-[var(--dim)] mt-3 leading-relaxed">
        Clock deadlines are the only thing that may ever ping, and only when they are due tomorrow, today, or overdue.
        Default <strong className="text-[var(--ink)]">OFF</strong> · at most <strong className="text-[var(--ink)]">two a week</strong> · quiet hours <strong className="text-[var(--ink)]">21:00–07:00</strong> your device’s clock · one switch pauses all.
        Pings are composed on this device from your own clockwatch. Nothing is transmitted, ever.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2.5">
        {perm !== 'granted'
          ? <button onClick={enable} className="rounded-xl bg-[var(--gold)] px-4 py-2 mono text-[9px] tracking-[0.2em] uppercase font-bold text-black hover:bg-[var(--gold2)]">Enable quiet pings</button>
          : <>
              <button onClick={toggleClock} aria-pressed={prefs.clockReminders} className={cx('rounded-xl border px-4 py-2 mono text-[9px] tracking-[0.2em] uppercase transition-colors', prefs.clockReminders ? 'border-[var(--gold)] text-[var(--gold)]' : 'border-[var(--line2)] text-[var(--dim)] hover:text-[var(--ink)]')}>{prefs.clockReminders ? 'Clock pings ON' : 'Clock pings OFF'}</button>
              <button onClick={togglePause} aria-pressed={prefs.pausedAll} className={cx('rounded-xl border px-4 py-2 mono text-[9px] tracking-[0.2em] uppercase transition-colors', prefs.pausedAll ? 'border-[#ff8a8a] text-[#ff8a8a]' : 'border-[var(--line2)] text-[var(--dim)] hover:text-[var(--ink)]')}>{prefs.pausedAll ? 'Paused — tap to resume' : 'Pause everything'}</button>
              <button onClick={test} className="rounded-xl border border-[var(--line2)] px-4 py-2 mono text-[9px] tracking-[0.2em] uppercase text-[var(--dim)] hover:text-[var(--ink)]">Send test ping</button>
            </>}
      </div>
      {note !== null && <p className="mono text-[8.5px] text-[var(--cyan)] mt-2.5 flex items-center gap-1.5"><ShieldCheck size={11} />{note}</p>}
      {!supported && <p className="mono text-[8.5px] text-[var(--dim)] mt-2.5">This browser cannot show notifications — the Clockwatch list still watches, and nothing here breaks.</p>}
    </section>
  );
}
