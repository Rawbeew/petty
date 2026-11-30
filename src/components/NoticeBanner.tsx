/* NoticeBanner — single-session dismissable status strip (one-time events:
   verified billing, gift activation, desk detection, referral credit).
   role=status: announced politely, never a live-region storm. */
import type { ReactNode } from 'react';
import { cx } from '../lib/ui';

export default function NoticeBanner({ tone, children, onDismiss }: {
  tone: 'gold' | 'cyan';
  children: ReactNode;
  onDismiss: () => void;
}) {
  return (
    <div role="status" className={cx(
      'relative z-10 flex items-center justify-center gap-3 border-b px-4 py-1.5 text-[11px] text-center',
      tone === 'gold' ? 'border-[rgba(242,193,78,0.35)] bg-[rgba(242,193,78,0.10)] text-[var(--gold)]'
                      : 'border-[rgba(89,213,240,0.35)] bg-[rgba(89,213,240,0.08)] text-[var(--cyan)]',
    )}>
      <span>{children}</span>
      <button onClick={onDismiss} className="mono text-[9px] underline underline-offset-2 hover:text-[var(--ink)] shrink-0" aria-label="Dismiss">Dismiss</button>
    </div>
  );
}
