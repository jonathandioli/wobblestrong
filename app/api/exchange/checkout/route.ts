import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { donationFor, SWAP_HANDLING, SWAP_KEEP_DONATION } from "@/lib/donation";
import { parseSku, skuFor } from "@/lib/products";
import { SHIPPING } from "@/lib/shipping";
import { getStripe } from "@/lib/server/stripe";
import { lookupOrder, newOrderNumber } from "@/lib/server/orders";
import { printfulConfigured, skuExists } from "@/lib/server/printful";

// A size swap is a new order for the same shirt in another size. The customer
// keeps (or passes on) the original. Two ways to pay for it:
//   "cost":     a flat $18 (about Printful's charge); the original donation
//               stays, and we cover any extra on pricier shirts.
//   "donation": a flat shipping & handling fee, and the original shirt's
//               donation covers the rest instead of going to the lab.

function siteUrl(req: Request) {
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || new URL(req.url).origin;
}

export async function POST(req: Request) {
  const stripe = getStripe();
  if (!stripe) return NextResponse.json({ error: "Size swaps open when the shop does." }, { status: 501 });

  const body = await req.json().catch(() => null);
  const { email, order, sku, size, option } = body ?? {};
  if ([email, order, sku, size].some((v) => typeof v !== "string") || (option !== "cost" && option !== "donation")) {
    return NextResponse.json({ error: "Pick a shirt, a new size and how you'd like to pay." }, { status: 400 });
  }

  try {
    const found = await lookupOrder(stripe, email, order);
    if (!found.ok) return NextResponse.json({ error: found.error }, { status: found.status });

    const item = found.items.find((i) => i.sku === sku);
    if (!item) return NextResponse.json({ error: "That shirt isn't in this order." }, { status: 400 });
    if (item.remaining < 1) return NextResponse.json({ error: "That shirt has already been swapped." }, { status: 409 });

    const old = parseSku(sku)!;
    if (size === old.size || !old.fit.sizes.includes(size)) {
      return NextResponse.json({ error: "Pick a different size." }, { status: 400 });
    }
    const newSku = skuFor(old.product, old.shade.code, size, old.variant);
    const next = parseSku(newSku)!;

    if (printfulConfigured() && !(await skuExists(newSku))) {
      console.error("[exchange] SKU not set up in Printful:", newSku);
      return NextResponse.json({ error: "That size isn't available for this shirt right now." }, { status: 409 });
    }

    const keepDonation = option === "cost";
    const amount = keepDonation ? SWAP_KEEP_DONATION : SWAP_HANDLING;
    const originalDonation = donationFor(old.product, old.fit.id, old.size);
    const swapOrder = newOrderNumber();
    const base = siteUrl(req);

    const meta = {
      kind: "exchange",
      order: swapOrder,
      exchange_of: `${found.order}:${sku}`,
      items: `${newSku}:1`,
      swap_option: option,
      // How this swap changes what goes to the lab, in dollars.
      donation_change: keepDonation ? "0" : (-originalDonation).toFixed(2),
    };

    const params: Stripe.Checkout.SessionCreateParams = {
      mode: "payment",
      customer_email: found.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: Math.round(amount * 100),
            product_data: {
              name: `Size swap: ${old.product.name}`,
              description: [
                `${old.size} → ${size}`,
                next.fit.name,
                next.shade.name,
                next.variant,
                keepDonation ? "Donation kept" : "Shipping & handling, donation used",
              ]
                .filter(Boolean)
                .join(" · "),
              metadata: { sku: newSku },
            },
          },
        },
      ],
      shipping_address_collection: { allowed_countries: [...SHIPPING.countries] },
      metadata: meta,
      payment_intent_data: { description: `WobbleStrong size swap ${swapOrder} for ${found.order}`, metadata: meta },
      success_url: `${base}/order/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/exchange`,
    };

    const session = await stripe.checkout.sessions.create(params);
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("[exchange] checkout failed", e);
    return NextResponse.json({ error: "Couldn't start the swap. Try again in a moment." }, { status: 502 });
  }
}
