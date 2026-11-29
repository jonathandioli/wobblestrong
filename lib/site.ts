// Placeholder: set the real support inbox before launch.
export const CONTACT_EMAIL = "hello@wobblestrong.com";

/** How long customers have to report a problem. Matches Printful's 30-day claim window, so keep it at 30 or less. */
export const CLAIM_DAYS = 30;

/**
 * Where the QR code on the mug points. It's printed on every mug, so it has to
 * work for years: switch this to a domain you own before the mug goes on sale,
 * then re-run `npm run mug:wrap` and the Printful sync.
 */
export const JOKE_URL = "https://wobblestrong.vercel.app/joke";

/** The daily dad joke mug. */
export const MUG_SLUG = "daily-dad-joke-mug";
