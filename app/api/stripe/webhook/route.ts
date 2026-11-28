import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { findShade, priceFor, products } from "@/lib/products";
import { donationFor } from "@/lib/donation";
import { getStripe } from "@/lib/server/stripe";
import { createOrder, findOrder, PrintfulError, type Recipient } from "@/lib/server/printful";
import { notify } from "@/lib/server/notify";

// Stripe calls this after payment. It turns the paid Checkout Session into a
// Printful order. Safe to receive the same event twice: the Stripe payment ID
// is the Printful order's external ID, so a duplicate is detected and skipped.

function parseItems(meta: string | undefined) {
  if (!meta) return [];
  return meta.split(",").map((pair) => {
    const [sku, qty] = pair.split(":");
    const [code, shadeCode, size] = sku.split("-");
    const product = products.find((p) => p.code === code);
    const fit = findShade(shadeCode)?.fit.id;
    const ok = product && fit;
    return {
      sku,
      quantity: Number(qty),
      product,
      price: ok ? priceFor(product, fit, size) : 0,
      donation: ok ? donationFor(product, fit, size) : 0,
    };
  });
}

function recipientFrom(session: Stripe.Checkout.Session): Recipient | null {
  const ship = session.collected_information?.shipping_details;
  const a = ship?.address;
  if (!ship || !a?.line1 || !a.city || !a.country || !a.postal_code) return null;
  return {
    name: ship.name,
    address1: a.line1,
    address2: a.line2 ?? undefined,
    city: a.city,
    state_code: a.state ?? undefined,
    country_code: a.country,
    zip: a.postal_code,
    email: session.customer_details?.email ?? undefined,
    phone: session.customer_details?.phone ?? undefined,
  };
}

async function fulfill(session: Stripe.Checkout.Session) {
  const pi = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
  const externalId = (pi ?? session.id).slice(-32);
  const summary = {
    stripe_session_id: session.id,
    stripe_payment_intent: pi ?? null,
    email: session.customer_details?.email ?? null,
    name: session.customer_details?.name ?? null,
    amount_subtotal: (session.amount_subtotal ?? 0) / 100,
    amount_shipping: (session.total_details?.amount_shipping ?? 0) / 100,
    amount_tax: (session.total_details?.amount_tax ?? 0) / 100,
    amount_discount: (session.total_details?.amount_discount ?? 0) / 100,
    amount_total: (session.amount_total ?? 0) / 100,
    currency: session.currency,
    order_number: session.metadata?.order ?? null,
    kind: session.metadata?.kind === "exchange" ? "size_swap" : "order",
    ...(session.metadata?.kind === "exchange" && {
      swap_of: session.metadata.exchange_of,
      swap_option: session.metadata.swap_option,
    }),
  };

  const items = parseItems(session.metadata?.items);
  const recipient = recipientFrom(session);
  if (!items.length || items.some((i) => !i.product || !(i.quantity > 0)) || !recipient) {
    // Nothing a retry can fix. Flag it for a human and stop.
    console.error("[webhook] can't build Printful order", session.id, session.metadata?.items);
    await notify("order.failed", { ...summary, reason: "Missing items or shipping address on the Stripe session", items: session.metadata?.items });
    return { retry: false };
  }

  const existing = await findOrder(externalId);
  if (existing) return { retry: false, order: existing, duplicate: true };

  try {
    const order = await createOrder({
      externalId,
      recipient,
      items: items.map((i) => ({ sku: i.sku, quantity: i.quantity, retailPrice: i.price.toFixed(2) })),
    });
    await notify("order.created", {
      ...summary,
      printful_order_id: order.id,
      printful_status: order.status,
      printful_costs: order.costs ?? null,
      items: items.map((i) => ({ sku: i.sku, name: i.product!.name, quantity: i.quantity, price: i.price })),
      // Estimated change to the lab donation from this order, in dollars. A swap
      // that keeps the donation is 0; a swap paid with the donation is negative.
      donation:
        session.metadata?.kind === "exchange"
          ? Number(session.metadata.donation_change ?? 0)
          : Math.round(items.reduce((n, i) => n + i.donation * i.quantity, 0) * 100) / 100,
      ship_to: { city: recipient.city, state: recipient.state_code, country: recipient.country_code },
    });
    return { retry: false, order };
  } catch (e) {
    const status = e instanceof PrintfulError ? e.status : 0;
    const retry = status === 0 || status === 429 || status >= 500;
    console.error("[webhook] Printful order failed", session.id, e);
    await notify("order.failed", { ...summary, reason: (e as Error).message, will_retry: retry, items: session.metadata?.items });
    return { retry };
  }
}

export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return NextResponse.json({ error: "Not configured" }, { status: 501 });

  const payload = await req.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(payload, req.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status !== "paid") return NextResponse.json({ received: true, skipped: "not paid yet" });
    const result = await fulfill(session);
    // A 500 makes Stripe retry later (it keeps trying for up to 3 days).
    if (result.retry) return NextResponse.json({ error: "Fulfillment failed, will retry" }, { status: 500 });
    return NextResponse.json({ received: true, printful_order: result.order?.id ?? null, duplicate: result.duplicate ?? false });
  }

  return NextResponse.json({ received: true });
}
