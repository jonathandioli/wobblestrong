import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { resolveLine } from "@/lib/products";
import { SHIPPING } from "@/lib/shipping";
import { getStripe } from "@/lib/server/stripe";
import { printfulConfigured, skuExists } from "@/lib/server/printful";
import { newOrderNumber } from "@/lib/server/orders";

const MAX_LINES = 25; // keeps the cart within Stripe's 500-character metadata limit

function siteUrl(req: Request) {
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || new URL(req.url).origin;
}

export async function POST(req: Request) {
  const stripe = getStripe();

  const body = await req.json().catch(() => null);
  const raw: unknown[] = Array.isArray(body?.lines) ? body.lines : [];
  if (raw.length === 0) return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });
  if (raw.length > MAX_LINES) return NextResponse.json({ error: `That's a lot of shirts. Max ${MAX_LINES} different items per order.` }, { status: 400 });

  // Prices and products always come from the server's catalog, never the browser.
  const lines = raw.map((l) => resolveLine(l as Record<string, unknown>));
  if (lines.some((l) => !l)) {
    return NextResponse.json({ error: "Something in your bag is no longer available. Remove it and try again." }, { status: 400 });
  }
  const items = lines as NonNullable<(typeof lines)[number]>[];

  // Don't take money for a shirt Printful can't print.
  if (printfulConfigured()) {
    try {
      const checks = await Promise.all(items.map((i) => skuExists(i.sku)));
      const missing = items.filter((_, n) => !checks[n]);
      if (missing.length) {
        console.error("[checkout] SKUs not set up in Printful:", missing.map((m) => m.sku));
        const names = [...new Set(missing.map((m) => m.product.name))].join(", ");
        return NextResponse.json({ error: `Sorry, ${names} isn't available in that option yet. Remove it to check out.` }, { status: 409 });
      }
    } catch (e) {
      console.error("[checkout] Printful check failed", e);
      return NextResponse.json({ error: "Checkout is having a moment. Try again shortly." }, { status: 502 });
    }
  }

  // No Stripe key yet: send the bag to the test checkout page, which walks the
  // same steps without charging anything. Setting STRIPE_SECRET_KEY switches to Stripe.
  if (!stripe) return NextResponse.json({ url: "/checkout/test" });

  const subtotal = items.reduce((n, i) => n + Math.round(i.unitPrice * 100) * i.qty, 0);
  const freeShipping = subtotal >= SHIPPING.freeOverCents;
  const base = siteUrl(req);
  const order = newOrderNumber();

  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    line_items: items.map((i) => ({
      quantity: i.qty,
      price_data: {
        currency: "usd",
        unit_amount: Math.round(i.unitPrice * 100),
        product_data: {
          name: i.product.name,
          description: [i.fit.name, i.shade.name, i.size, i.variant].filter(Boolean).join(" · "),
          metadata: { sku: i.sku },
        },
      },
    })),
    shipping_address_collection: { allowed_countries: [...SHIPPING.countries] },
    shipping_options: [
      {
        shipping_rate_data: {
          display_name: freeShipping ? "Free shipping" : "Standard shipping",
          type: "fixed_amount",
          fixed_amount: { amount: freeShipping ? 0 : SHIPPING.standardCents, currency: "usd" },
          delivery_estimate: { minimum: { unit: "business_day", value: 5 }, maximum: { unit: "business_day", value: 10 } },
        },
      },
    ],
    phone_number_collection: { enabled: true },
    automatic_tax: { enabled: process.env.STRIPE_AUTOMATIC_TAX === "on" },
    allow_promotion_codes: true,
    // The webhook rebuilds the Printful order from this. Format: SKU:qty,SKU:qty
    // The order number is what customers use to look up an order for a size swap.
    metadata: { order, items: items.map((i) => `${i.sku}:${i.qty}`).join(",") },
    payment_intent_data: { description: `WobbleStrong order ${order}`, metadata: { order } },
    success_url: `${base}/order/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/shop`,
  };

  try {
    const session = await stripe.checkout.sessions.create(params);
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("[checkout] Stripe session failed", e);
    return NextResponse.json({ error: "Couldn't start checkout. Try again in a moment." }, { status: 502 });
  }
}
