import type { CartLine } from "@/components/CartProvider";

// The one place the storefront talks to a checkout. Today it calls a stub
// route. When the vendor is chosen, /app/api/checkout/route.ts becomes either:
//   - Stripe Checkout session + Printful order on payment webhook, or
//   - a Shopify Storefront API cart, with Printful synced to Shopify.
// Nothing else in the site has to change.

export type CheckoutResult = { url: string } | { error: string };

export async function startCheckout(lines: CartLine[]): Promise<CheckoutResult> {
  try {
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines }),
    });
    const data = await res.json();
    if (res.ok && data.url) return { url: data.url };
    return { error: data.error ?? "Checkout failed." };
  } catch {
    return { error: "Couldn't reach checkout. Try again in a moment." };
  }
}
