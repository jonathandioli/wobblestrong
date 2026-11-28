import "server-only";
import { randomInt } from "node:crypto";
import type Stripe from "stripe";
import { donationFor, SWAP_WINDOW_DAYS } from "@/lib/donation";
import { parseSku } from "@/lib/products";

// Orders live in Stripe; there's no database. Each paid Checkout Session
// carries metadata: order (our order number), items (SKU:qty list), and for
// size swaps kind=exchange plus exchange_of=ORDER:SKU.

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I/L

export function newOrderNumber() {
  let s = "WS-";
  for (let i = 0; i < 6; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return s;
}

export function normalizeOrderNumber(raw: string) {
  const s = raw.trim().toUpperCase().replace(/\s+/g, "");
  return s.startsWith("WS-") ? s : `WS-${s.replace(/^WS/, "")}`;
}

export function parseItemList(meta: string | undefined) {
  if (!meta) return [];
  return meta.split(",").map((pair) => {
    const [sku, qty] = pair.split(":");
    return { sku, qty: Number(qty) };
  });
}

export type SwapItem = {
  sku: string;
  slug: string;
  name: string;
  fit: string;
  fitName: string;
  shade: string;
  shadeName: string;
  size: string;
  variant?: string;
  sizes: string[];
  /** Units of this SKU that can still be swapped. */
  remaining: number;
  donation: number;
};

export type OrderLookup =
  | { ok: true; order: string; email: string; items: SwapItem[] }
  | { ok: false; status: number; error: string };

/**
 * Find a paid order by email and order number, plus how many of each shirt
 * can still be swapped. Needs both, so an order number alone reveals nothing.
 */
export async function lookupOrder(stripe: Stripe, emailRaw: string, orderRaw: string): Promise<OrderLookup> {
  const email = emailRaw.trim().toLowerCase();
  const order = normalizeOrderNumber(orderRaw);
  const notFound = { ok: false as const, status: 404, error: "We couldn't find that order. Check the email and order number on your receipt." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !/^WS-[A-Z0-9]{6}$/.test(order)) return notFound;

  const sessions: Stripe.Checkout.Session[] = [];
  for await (const s of stripe.checkout.sessions.list({ customer_details: { email }, status: "complete", limit: 100 })) {
    if (s.payment_status === "paid") sessions.push(s);
    if (sessions.length >= 300) break;
  }

  const original = sessions.find((s) => s.metadata?.order === order && s.metadata?.kind !== "exchange");
  if (!original) return notFound;

  const ageDays = (Date.now() / 1000 - original.created) / 86400;
  if (ageDays > SWAP_WINDOW_DAYS) {
    return { ok: false, status: 410, error: `Size swaps are open for ${SWAP_WINDOW_DAYS} days after you order, and this one is older. Email us and we'll see what we can do.` };
  }

  const used = new Map<string, number>();
  for (const s of sessions) {
    const of = s.metadata?.exchange_of;
    if (s.metadata?.kind === "exchange" && of?.startsWith(`${order}:`)) {
      const sku = of.slice(order.length + 1);
      used.set(sku, (used.get(sku) ?? 0) + 1);
    }
  }

  const items: SwapItem[] = [];
  for (const { sku, qty } of parseItemList(original.metadata?.items)) {
    const line = parseSku(sku, Math.max(1, qty || 1));
    if (!line) continue;
    items.push({
      sku,
      slug: line.product.slug,
      name: line.product.name,
      fit: line.fit.id,
      fitName: line.fit.name,
      shade: line.shade.code,
      shadeName: line.shade.name,
      size: line.size,
      variant: line.variant,
      sizes: [...line.fit.sizes],
      remaining: Math.max(0, line.qty - (used.get(sku) ?? 0)),
      donation: donationFor(line.product, line.fit.id, line.size),
    });
  }
  return { ok: true, order, email, items };
}
