// Flat-rate shipping shown at Stripe checkout. Placeholder numbers: set them
// so they roughly cover Printful's shipping charge (about $4.95 for one tee
// in the US, plus a bit per extra item at the time of writing; check their rates).
export const SHIPPING = {
  countries: ["US"] as const,
  standardCents: 599,
  freeOverCents: 7500,
};
