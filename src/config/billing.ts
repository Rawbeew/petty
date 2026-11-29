/* Petty — billing configuration. SEAT-ANCHORED, owner-set (2026-11-30): $8.88 per seat per month.
 * Team = 12 seats + the account owner (13) @ $7.88/seat — PRICING INVERSION (owner, 2026-11-29): cheaper than
 * stacking 13 Premiums ($115.44) by design — captures the cluster before it leaks into 13 individual accounts.
 * Org  = 24 seats @ 3× the seat rate ($26.64/seat) = $639.36/mo · $6,393.60/yr (2 months free).
 * Premium (1 seat) = $8.88/mo · $88.80/yr. Org 25+: contact-us, flat, scoped per deal (owner-internal engagement lane).
 * NO APP STORE rails (owner, 2026-11-29): Petty ships as web + installable PWA direct from this repo — no App Store / Play
 * distribution, no in-app purchase, no commission. Stripe Payment Links only.
 * Entitlement activates ONLY via a server-verified claim: Stripe checkout → success redirect with session_id →
 * the app asks you to sign in with the checkout email → the claim-plan Edge Function verifies the session with Stripe →
 * profiles.plan is written → THIS DEVICE caches it. No accounts configured ⇒ no entitlement unlocks, ever.
 * There is NO self-reported/honor unlock anywhere in this codebase — buyers without the backend get honest silence.
 * Law never sits behind any of this. Metering, rev-share, success fees: never. Setup: README § Billing · doctrine: owner-internal. */
import { safeGet, safeSet } from '../lib/safeStorage';

export const BILLING = {
  /* Name anchored to the product brief (Premium), storage key stays 'household' */
  planName: 'Premium',
  monthlyLink: '',   /* paste https://buy.stripe.com/… for $8.88/mo (premium-monthly price) */
  annualLink: '',    /* paste https://buy.stripe.com/… for $88.80/yr (premium-annual price = 2 months free) */
  portalLink: '',    /* paste Stripe Customer Portal login URL — one-tap manage/cancel */
  monthlyPrice: '$8.88', annualPrice: '$88.80', seats: 1,
  /* TEAM is a pricing inversion (owner, 2026-11-29): $7.88/seat, cheaper per seat than Premium — adoption over margin.
     Deliberately below the 13-account cannibalization threshold; see owner-internal TEAM economics. */
  teamMonthlyLink: '', teamAnnualLink: '', teamMonthlyPrice: '$7.88', teamAnnualPrice: '$1,024.40', teamSeats: 13,
  teamMonthlyTotal: '$102.44',
  teamSeatMath: '13 seats × $7.88/seat/mo = $102.44/mo · $1,024.40/yr (billed annually, 2 months free)',
  /* Org = 24 seats @ 3× seat rate ($26.64/seat) — institutional flat annual (2 months free) */
  orgAnnualLink: '', orgAnnualPrice: '$6,393.60', orgSeats: 24,
  orgSeatRate: '$26.64', orgMonthlyTotal: '$639.36',
  orgSeatMath: '24 seats × ($8.88 × 3 = $26.64/seat) = $639.36/mo · flat $6,393.60/yr (2 months free)',
  orgContact: 'GitHub issues, or the SECURITY.md contact path — no public domain yet',
  /* One-time support — optional, $8.88 flat, offered only at the win moment (Resolved → recovery logged).
     Empty ⇒ the surface never renders (verified-only doctrine). Never solicited twice in one sitting; capped client-side. */
  supportOnceLink: '',
  /* 25+ seats: above the published Org band there is no public price — it's a custom flat
     quoted per engagement (see owner-internal engagement lanes), never per-seat metering. */
  orgCustomNote: 'Org 25+ seats — contact us: custom flat engagement, scoped per deal. Published tiers pending owner sign-off (owner-internal engagement lane).',
};
export const isTeamConfigured = (): boolean =>
  BILLING.teamMonthlyLink.startsWith('https://buy.stripe.com/') || BILLING.teamAnnualLink.startsWith('https://buy.stripe.com/');
export const isOrgConfigured = (): boolean =>
  BILLING.orgAnnualLink.startsWith('https://buy.stripe.com/');

export const isSupportConfigured = (): boolean =>
  BILLING.supportOnceLink.startsWith('https://buy.stripe.com/');

export const isBillingConfigured = (): boolean =>
  BILLING.monthlyLink.startsWith('https://buy.stripe.com/') && BILLING.annualLink.startsWith('https://buy.stripe.com/');

export type Plan = 'free' | 'household';
/* The cache in safeStorage is a receipt of a VERIFIED claim — never a grant. It is written
   only by the claim-plan flow after Stripe confirms payment and email match. Anything else
   calling setPlan is a doctrine violation; getPlan without a verified claim can only ever read 'free'. */
export const getPlan = (): Plan => (safeGet('petty.plan') === 'household' ? 'household' : 'free');
/* Cached VERIFIED gift trial grant — written ONLY by lib/gift after claim-gift returns OK.
   Reading an expired timestamp just means it's gone; nothing here creates entitlement. */
/** Gift-trial status for rendering — render-time impurity lives here, not in components. */
export const giftTrialStatus = (): { active: boolean; until: number | null; untilLabel: string | null } => {
  const raw = safeGet('petty.gift.trial');
  if (!raw) return { active: false, until: null, untilLabel: null };
  try {
    const v: unknown = JSON.parse(raw);
    const until: unknown = typeof v === 'object' && v !== null ? Reflect.get(v, 'until') : undefined;
    if (typeof until !== 'number' || !Number.isFinite(until)) return { active: false, until: null, untilLabel: null };
    return { active: until > Date.now(), until, untilLabel: new Date(until).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) };
  } catch { return { active: false, until: null, untilLabel: null }; }
};
export const hasGiftTrial = (): boolean => {
  const raw = safeGet('petty.gift.trial');
  if (!raw) return false;
  try {
    const v: unknown = JSON.parse(raw);
    if (typeof v !== 'object' || v === null) return false;
    const until: unknown = Reflect.get(v, 'until');
    return typeof until === 'number' && Number.isFinite(until) && until > Date.now();
  } catch { return false; }
};
export const setPlan = (p: Plan): void => { safeSet('petty.plan', p); };

/* What the plan actually gates — kept deliberately small and honest:
   free = everything except the manual Clockwatch cap. Statute-clock imports
   (deposit packet / complaint desk) are NEVER capped — the law doesn't wait for billing. */
export const CLOCKWATCH_FREE_CAP = 5;
export const clockwatchCapHit = (activeCount: number): boolean => getPlan() === 'free' && !hasGiftTrial() && activeCount >= CLOCKWATCH_FREE_CAP;
