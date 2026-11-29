import type { Metadata } from "next";
import Link from "next/link";
import { ClearCart } from "@/components/ClearCart";
import { CrownMark } from "@/components/Crown";
import { getStripe } from "@/lib/server/stripe";
import { SWAP_WINDOW_DAYS } from "@/lib/donation";

export const metadata: Metadata = { title: "Thank you", robots: { index: false } };

export default async function Success({ searchParams }: { searchParams: Promise<{ session_id?: string; test?: string }> }) {
  const { session_id, test } = await searchParams;
  // From the test checkout (no Stripe key): same page, nothing was charged.
  if (!getStripe() && typeof test === "string" && /^WS-[A-Z0-9]{6}$/.test(test)) {
    return (
      <section className="section">
        <ClearCart />
        <div className="wrap prose" style={{ textAlign: "center" }}>
          <CrownMark size={72} color="var(--gold-2)" className="center-mark" />
          <h1 style={{ fontSize: "clamp(40px, 6vw, 64px)", fontWeight: 800, margin: "24px 0 16px" }}>Thank you.</h1>
          <p className="test-banner" role="note"><strong>Test order.</strong> Nothing was charged and nothing will ship.</p>
          <p>
            Your order is in. Every shirt is printed just for you, so give it a few days to be made before it ships.
            A receipt is on its way to your email, and you&apos;ll get tracking when it ships.
          </p>
          <p className="order-number">Order number <strong>{test}</strong></p>
          <p className="muted">A quarter of the profit from this order goes to rare disease research. Own your wobble.</p>
          <p style={{ marginTop: 32 }}>
            <Link href="/shop" className="btn btn-dark">Back to the shop</Link>
          </p>
        </div>
      </section>
    );
  }
  let firstName: string | null = null;
  let email: string | null = null;
  let paid = false;
  let order: string | null = null;
  let isSwap = false;

  const stripe = getStripe();
  if (stripe && session_id?.startsWith("cs_")) {
    try {
      const s = await stripe.checkout.sessions.retrieve(session_id);
      paid = s.payment_status === "paid";
      firstName = s.customer_details?.name?.split(" ")[0] ?? null;
      email = s.customer_details?.email ?? null;
      order = s.metadata?.order ?? null;
      isSwap = s.metadata?.kind === "exchange";
    } catch {}
  }

  return (
    <section className="section">
      {paid && <ClearCart />}
      <div className="wrap prose" style={{ textAlign: "center" }}>
        <CrownMark size={72} color="var(--gold-2)" className="center-mark" />
        <h1 style={{ fontSize: "clamp(40px, 6vw, 64px)", fontWeight: 800, margin: "24px 0 16px" }}>
          {paid ? `Thank you${firstName ? `, ${firstName}` : ""}.` : "Thanks for stopping by."}
        </h1>
        {paid ? (
          <>
            <p>
              Your order is in. Every shirt is printed just for you, so give it a few days to be made before it ships.
              {email && <> A receipt is on its way to {email}, and you&apos;ll get tracking when it ships.</>}
            </p>
            {order && (
              <p className="order-number">
                Order number <strong>{order}</strong>
              </p>
            )}
            {isSwap ? (
              <p className="muted">Your new size is on the way. Keep the first one, or pass it on to someone it fits.</p>
            ) : (
              <>
                <p className="muted">A quarter of the profit from this order goes to rare disease research. Own your wobble.</p>
                {order && (
                  <p className="muted small">
                    Wrong size? <Link href={`/exchange?order=${order}`}>Swap it</Link> within {SWAP_WINDOW_DAYS} days with this order number.
                  </p>
                )}
              </>
            )}
          </>
        ) : (
          <p className="muted">We couldn&apos;t find a completed order for this link. If you were charged, your receipt email has the details.</p>
        )}
        <p style={{ marginTop: 32 }}>
          <Link href="/shop" className="btn btn-dark">Back to the shop</Link>
        </p>
      </div>
    </section>
  );
}
