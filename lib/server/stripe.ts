import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

/** Returns null when Stripe isn't configured, so the site still runs. */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  if (!client) {
    // STRIPE_API_BASE points test keys at a local mock (for automated tests). Ignored for live keys.
    const base = key.startsWith("sk_test_") && process.env.STRIPE_API_BASE ? new URL(process.env.STRIPE_API_BASE) : null;
    client = new Stripe(
      key,
      base ? { host: base.hostname, port: Number(base.port) || undefined, protocol: base.protocol.replace(":", "") as "http" | "https" } : undefined,
    );
  }
  return client;
}
