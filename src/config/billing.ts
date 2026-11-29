/* Petty — billing configuration. Premium $20/mo · $200/yr (ChatGPT-Plus anchor) · Team $25/seat/mo (12 seats + owner) · Org 24 seats flat.
 * Entitlement activates ONLY via a server-verified claim: Stripe checkout → success redirect with session_id →
 * the app asks you to sign in with the checkout email → the claim-plan Edge Function verifies the session with Stripe →
 * profiles.plan is written → THIS DEVICE caches it. No accounts configured ⇒ no entitlement unlocks, ever.
 * There is NO self-reported/honor unlock anywhere in this codebase — buyers without the backend get honest silence.
 * Law never sits behind any of this. Metering, rev-share, success fees: never. Setup: README § Billing · doctrine: docs/MONETIZATION.md. */
import { safeGet, safeSet } from '../lib/safeStorage';

export const BILLING = {
  /* Name anchored to the product brief (Premium), storage key stays 'household' */
  planName: 'Premium',
  monthlyLink: '',   /* paste https://buy.stripe.com/… for $20/mo (premium-monthly price) */
  annualLink: '',    /* paste https://buy.stripe.com/… for $200/yr (premium-annual price = 2 months free) */
  portalLink: '',    /* paste Stripe Customer Portal login URL — one-tap manage/cancel */
  monthlyPrice: '$20', annualPrice: '$200', seats: 1,
  /* Team = 12 seats + the account owner (13 humans). ChatGPT-Team-anchored price. */
  teamMonthlyLink: '', teamAnnualLink: '', teamMonthlyPrice: '$25', teamAnnualPrice: '$3,900', teamSeats: 13,
  teamSeatMath: '13 seats × $25/seat/mo = $325/mo · $3,900/yr (billed annually)',
  /* Org = 24 seats, flat annual (2 months free vs monthly) — institutional, no metering ever */
  orgAnnualLink: '', orgAnnualPrice: '$6,000', orgSeats: 24,
  orgSeatMath: '24 seats × $25/seat = $600/mo · flat $6,000/yr (2 months free)',
  orgContact: 'GitHub issues, or the SECURITY.md contact path — no public domain yet',
  /* 25+ seats: above the published Org band there is no public price — it's a custom flat
     quoted per engagement (see docs/B2B.md Lane 5/4), never per-seat metering. */
  orgCustomNote: 'Org 25+ seats — contact us: custom flat engagement, scoped per deal. Published tiers pending owner sign-off (docs/B2B.md § 25+).',
};
export const isTeamConfigured = (): boolean =>
  BILLING.teamMonthlyLink.startsWith('https://buy.stripe.com/') || BILLING.teamAnnualLink.startsWith('https://buy.stripe.com/');
export const isOrgConfigured = (): boolean =>
  BILLING.orgAnnualLink.startsWith('https://buy.stripe.com/');

export const isBillingConfigured = (): boolean =>
  BILLING.monthlyLink.startsWith('https://buy.stripe.com/') && BILLING.annualLink.startsWith('https://buy.stripe.com/');

export type Plan = 'free' | 'household';
/* The cache in safeStorage is a receipt of a VERIFIED claim — never a grant. It is written
   only by the claim-plan flow after Stripe confirms payment and email match. Anything else
   calling setPlan is a doctrine violation; getPlan without a verified claim can only ever read 'free'. */
export const getPlan = (): Plan => (safeGet('petty.plan') === 'household' ? 'household' : 'free');
export const setPlan = (p: Plan): void => { safeSet('petty.plan', p); };

/* What the plan actually gates — kept deliberately small and honest:
   free = everything except the manual Clockwatch cap. Statute-clock imports
   (deposit packet / complaint desk) are NEVER capped — the law doesn't wait for billing. */
export const CLOCKWATCH_FREE_CAP = 5;
export const clockwatchCapHit = (activeCount: number): boolean => getPlan() === 'free' && activeCount >= CLOCKWATCH_FREE_CAP;
