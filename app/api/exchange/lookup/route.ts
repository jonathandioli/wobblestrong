import { NextResponse } from "next/server";
import { getStripe } from "@/lib/server/stripe";
import { lookupOrder } from "@/lib/server/orders";

export async function POST(req: Request) {
  const stripe = getStripe();
  if (!stripe) return NextResponse.json({ error: "Size swaps open when the shop does." }, { status: 501 });
  const body = await req.json().catch(() => null);
  if (typeof body?.email !== "string" || typeof body?.order !== "string") {
    return NextResponse.json({ error: "Enter your email and order number." }, { status: 400 });
  }
  try {
    const found = await lookupOrder(stripe, body.email, body.order);
    if (!found.ok) return NextResponse.json({ error: found.error }, { status: found.status });
    return NextResponse.json({ order: found.order, items: found.items });
  } catch (e) {
    console.error("[exchange] lookup failed", e);
    return NextResponse.json({ error: "Couldn't look that up right now. Try again in a moment." }, { status: 502 });
  }
}
