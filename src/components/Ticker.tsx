/* Statutory ticker — law, not headlines. Duplicated for seamless loop;
   second copy aria-hidden. Pauses on hover; frozen under reduced-motion. */
const TICKER_FACTS = [
  '14 CFR Part 260 — bag fee held past 12h (domestic)? File the report; the refund is automatic',
  'Montreal 1999 — 1,519 SDR · 7 days damage notice · 21 days delay — miss it and no action lies (Art. 31(4))',
  'EU261 €250/€400/€600 · UK261 £220/£350/£520 — fixed by distance band',
  'CTA APPR — C$400/C$700/C$1,000 (large) when it’s in the carrier’s control — s. 19',
  'YMYL — citation-or-silence · Petty never sells finder’s fees, only flat subscriptions',
].join('   ·   ');

export default function Ticker() {
  return (
    <div className="relative z-10 border-b border-[var(--line)] bg-[#080a10] h-8 overflow-hidden flex items-center marquee-wrap" aria-label="Statutory facts ticker">
      <div className="marquee mono text-[9px] tracking-[0.12em] text-[#a9b0c8] pl-4">
        <span>{TICKER_FACTS}&nbsp;&nbsp;&nbsp;·&nbsp;&nbsp;&nbsp;</span>
        <span aria-hidden="true">{TICKER_FACTS}&nbsp;&nbsp;&nbsp;·&nbsp;&nbsp;&nbsp;</span>
      </div>
    </div>
  );
}
