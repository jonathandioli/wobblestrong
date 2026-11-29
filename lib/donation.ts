// Donation and size-swap math. Safe to use in the browser and on the server.
//
// Donation per shirt = 25% of its profit, where
//   profit = price − Printful's charge (blank + print) − Stripe's card fee.
// Shipping is charged separately and roughly covers Printful's shipping, so
// it's left out. These are estimates: check them against real Printful and
// Stripe statements once orders come in.

import { BACK_PRINT_COST, fits, priceFor, sizeUpcharge, type Fit, type Product } from "./products";

export const DONATION_SHARE = 0.25;

/** Stripe's standard US card fee. */
const STRIPE_PCT = 0.029;
const STRIPE_FIXED = 0.3;

// Two ways to pay for a size swap (a new Printful order for the new size):

/**
 * Flat price that keeps the original donation. Roughly what Printful charges
 * for a standard shirt plus shipping ($11.92 + $4.95 + card fee ≈ $17.71);
 * on bigger sizes, relaxed fit or back prints we cover the difference.
 */
export const SWAP_KEEP_DONATION = 18;

/** Flat price where the original shirt's donation covers the rest. */
export const SWAP_HANDLING = 9.99;

/** Days after the original order that a size swap is offered. */
export const SWAP_WINDOW_DAYS = 45;

const cents = (n: number) => Math.round(n * 100) / 100;

/** What Printful charges for one shirt in this fit and size. */
export function costFor(p: Product, fit: Fit, size: string) {
  return cents(fits[fit].baseCost + (sizeUpcharge[size] ?? 0) + (p.hasBack ? BACK_PRINT_COST : 0));
}

export function stripeFee(amount: number) {
  return cents(amount * STRIPE_PCT + STRIPE_FIXED);
}

/** Estimated donation from one shirt, in dollars (never negative). */
export function donationFor(p: Product, fit: Fit, size: string) {
  const price = priceFor(p, fit, size);
  const profit = price - costFor(p, fit, size) - stripeFee(price);
  return Math.max(0, cents(profit * DONATION_SHARE));
}

/** "$4.23", or "$18" for whole amounts. */
export function formatMoney(n: number) {
  return Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`;
}
