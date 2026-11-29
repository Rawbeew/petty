/* THE ADVOCATE DOSSIER — the artifact that makes leaving expensive (evidence-gravity moat).
 * One self-contained .txt a respondent, ombudsman, small-claims clerk or lawyer can read cold:
 * caption → demand → timeline → clocks → recovery tally → the doctrine note.
 * Assembled on-device from YOUR matter; nothing is uploaded, ever. Photos stay on this device —
 * print them for the physical bundle where your forum requires wet-ink exhibits. */
import type { Matter } from './matters';
import { getClockStats, loadReminders } from './reminders';
import { getPlan } from '../config/billing';

const line = (): string => '─'.repeat(72);
const fmt = (v: string | undefined | null, fallback = '—'): string => (v?.trim() ? v : fallback);
const STATUS_LABEL: Record<Matter['status'], string> = {
  open: 'OPEN — drafted, not yet sent', filed: 'FILED', awaiting: 'AWAITING RESPONSE', response: 'RESPONSE RECEIVED',
  resolved: 'RESOLVED', escalated: 'ESCALATED TO NEXT RUNG', closed: 'CLOSED',
};

export const buildDossier = (m: Matter): string => {
  const clocks = loadReminders().filter(r => r.source === 'complaint');
  const open = clocks.filter(r => !r.done).length;
  const beaten = clocks.filter(r => r.done).length;
  const lifetime = getClockStats();
  const timeline = m.events.length > 0
    ? m.events.map(e => `  ${e.at.slice(0, 19).replace('T', ' ')}Z — ${e.label}`).join('\n')
    : '  (no timeline entries yet — statuses you log appear here)';
  const activation = getPlan() === 'household' ? 'Petty Premium verified (as cached on this device)' : 'Petty FREE tier — law never gated, letters always free';
  return [
    'PETTY — ADVOCATE DOSSIER',
    `Generated ${new Date().toISOString()} · assembled on-device · not sent anywhere`,
    line(),
    'CASE CAPTION',
    `  Respondent / business : ${fmt(m.business)}`,
    `  Market                : ${fmt(m.market)}${m.division ? ` · ${m.division.toUpperCase()}` : ''}`,
    `  Issue                 : ${fmt(m.issueLabel)}  (id: ${m.issueId})`,
    `  Incident date         : ${fmt(m.date)}`,
    `  Amount at stake       : ${fmt(m.amount, 'not stated')}`,
    `  Status                : ${STATUS_LABEL[m.status]}`,
    `  Reference no.         : ${fmt(m.referenceNo)}`,
    `  Filed                 : ${fmt(m.filedAt)} · expected response ${fmt(m.expectedResponseAt)}`,
    `  Created               : ${m.createdAt} · last update ${m.updatedAt}`,
    line(),
    'WHAT HAPPENED (as recorded by the advocate)',
    `  ${fmt(m.what, '(not described)')}`,
    line(),
    'TIMELINE OF RECORD',
    timeline,
    m.outcome ? line() + '\nOUTCOME\n  ' + m.outcome : '',
    m.recoveryAmount ? line() + '\nRECOVERY\n  ' + m.recoveryAmount : '',
    line(),
    'LINKED CLOCKS (this device)',
    `  Complaint-track clocks: ${open} open · ${beaten} beaten`,
    `  Lifetime on this device: ${lifetime.watched} watched · ${lifetime.beaten} beaten · ${lifetime.deleted} deleted by hand`,
    '  The machine does not remind anyone of anything. The human signs and follows.',
    line(),
    'EVIDENCE',
    '  Photographs and documents for this case live in the Petty vault ON THIS DEVICE',
    '  (IndexedDB, origin-scoped). They are not in this file and never leave the device in any mode.',
    '  Print or export originals for any forum requiring wet-ink exhibits; attach copies as the',
    '  forum’s rules demand. Do not rely on this text alone as documentary evidence.',
    line(),
    'HOW TO READ THIS (for a clerk, ombudsman or respondent)',
    '  1. The demand cites the statute under which the claim lies; see the correspondence',
    '     bundle for the full letter. Deadlines in this file are self-imposed, statute-anchored.',
    '  2. Amounts are figures typed by the advocate; verify against exhibits before awarding.',
    '  3. This file is information, not legal advice, and is not an assertion of any fact',
    '     beyond what the advocate entered. Petty is not retained by anyone; no fee interest',
    '     attaches to this outcome in any amount, ever.',
    line(),
    `${activation} · Petty — the complaint desk that answers to the citizen, not the counter.`,
  ].filter(Boolean).join('\n');
};
