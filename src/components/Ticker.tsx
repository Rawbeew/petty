/* Statutory ticker — law, not headlines. Duplicated for seamless loop;
   second copy aria-hidden. Pauses on hover, on keyboard focus of its control,
   via its own pause button, and freezes under reduced-motion. */
import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
const TICKER_FACTS = [
  '14 CFR Part 260 — bag fee held past 12h (domestic)? File the report; the refund is automatic',
  'Montreal 1999 — 1,519 SDR · 7 days damage notice · 21 days delay — miss it and no action lies (Art. 31(4))',
  'EU261 €250/€400/€600 · UK261 £220/£350/£520 — fixed by distance band',
  'CTA APPR — C$400/C$700/C$1,000 (large) when it’s in the carrier’s control — s. 19',
  'YMYL — citation-or-silence · Petty never sells finder’s fees, only flat subscriptions',
].join('   ·   ');

export default function Ticker() {
  const [paused, setPaused] = useState(false);
  return (
    <div role="region" className="relative z-10 border-b border-[var(--line)] bg-[#080a10] h-8 overflow-hidden flex items-center marquee-wrap" aria-label="Statutory facts ticker">
      <div className="marquee mono text-[9px] tracking-[0.12em] text-[#a9b0c8] pl-4" style={paused ? { animationPlayState: 'paused' } : undefined}>
        <span>{TICKER_FACTS}&nbsp;&nbsp;&nbsp;·&nbsp;&nbsp;&nbsp;</span>
        <span aria-hidden="true">{TICKER_FACTS}&nbsp;&nbsp;&nbsp;·&nbsp;&nbsp;&nbsp;</span>
      </div>
      <button onClick={() => { setPaused(p => !p); }} aria-pressed={paused} aria-label={paused ? 'Resume the statute ticker' : 'Pause the statute ticker'} title={paused ? 'Resume' : 'Pause'} className="absolute right-1 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-[#8a8fa3] hover:text-[var(--ink)] hover:bg-[var(--panel2)] transition-colors">
        {paused ? <Play size={10} aria-hidden /> : <Pause size={10} aria-hidden />}
      </button>
    </div>
  );
}
