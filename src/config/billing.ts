/* Petty — billing configuration. Premium $20/mo · $200/yr (ChatGPT-Plus anchor) · Team $25/seat/mo (12 seats + owner) · Org 24 seats flat.
 * Entitlement is self-reported on-device (honor system) unless accounts+claim-plan verify it server-side —
 * law never sits behind the door. Metering, rev-share, success fees: never. Setup: README § Billing · doctrine: docs/MONETIZATION.md. */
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
};
export const isTeamConfigured = (): boolean =>
  BILLING.teamMonthlyLink.startsWith('https://buy.stripe.com/') || BILLING.teamAnnualLink.startsWith('https://buy.stripe.com/');
export const isOrgConfigured = (): boolean =>
  BILLING.orgAnnualLink.startsWith('https://buy.stripe.com/');

export const isBillingConfigured = (): boolean =>
  BILLING.monthlyLink.startsWith('https://buy.stripe.com/') && BILLING.annualLink.startsWith('https://buy.stripe.com/');

export type Plan = 'free' | 'household';
export const getPlan = (): Plan => (safeGet('petty.plan') === 'household' ? 'household' : 'free');
export const setPlan = (p: Plan): void => { safeSet('petty.plan', p); };

/* What the plan actually gates — kept deliberately small and honest:
   free = everything except the manual Clockwatch cap. Statute-clock imports
   (deposit packet / complaint desk) are NEVER capped — the law doesn't wait for billing. */
export const CLOCKWATCH_FREE_CAP = 5;
export const clockwatchCapHit = (activeCount: number): boolean => getPlan() === 'free' && activeCount >= CLOCKWATCH_FREE_CAP;
