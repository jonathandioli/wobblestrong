import type { Metadata } from "next";
import Link from "next/link";
import { SHIPPING } from "@/lib/shipping";
import { CLAIM_DAYS, CONTACT_EMAIL } from "@/lib/site";
import { formatMoney, SWAP_HANDLING, SWAP_KEEP_DONATION, SWAP_WINDOW_DAYS } from "@/lib/donation";

export const metadata: Metadata = {
  title: "Shipping & returns",
  description: "How WobbleStrong shirts ship, and what happens if something goes wrong.",
};

const dollars = (cents: number) => `$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`;

// Built around Printful's policy (printful.com/policies/returns): they cover
// misprints, damage and lost packages if reported within 30 days. Size swaps
// are a new Printful order, so the customer covers them (see /exchange).
export default function Shipping() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>Shipping &amp; returns</h1>
          <p>Every shirt is printed when you order it, just for you. Here&apos;s what that means.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap prose">
          <h2>Shipping</h2>
          <ul>
            <li>Your shirt is printed to order and usually ships in 3–7 business days.</li>
            <li>Delivery takes another 3–5 business days after that. You&apos;ll get tracking by email when it ships.</li>
            <li>
              Shipping is a flat {dollars(SHIPPING.standardCents)} per order, and free on orders over {dollars(SHIPPING.freeOverCents)}.
            </li>
            <li>We ship to the US for now.</li>
          </ul>

          <h2>Something wrong with your shirt?</h2>
          <p>
            If it arrives misprinted, damaged, or just plain wrong, we&apos;ll send you a new one for free. Email{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> within {CLAIM_DAYS} days of delivery with your order
            number and a photo of the problem. No need to send it back.
          </p>

          <h2>Package never showed up?</h2>
          <p>
            Let us know within {CLAIM_DAYS} days of the expected delivery date and we&apos;ll track it down or send a
            replacement.
          </p>

          <h2>Wrong size? Swap it.</h2>
          <p>
            Every shirt is made to order, so we can&apos;t take returns. But if the size is off, we&apos;ll print you a new
            one within {SWAP_WINDOW_DAYS} days of your order. Keep the first shirt or pass it on. You choose how to cover the
            new one:
          </p>
          <ul>
            <li>
              <strong>Pay {formatMoney(SWAP_KEEP_DONATION)}</strong>, about what it costs us to print and ship a new shirt,
              and your original donation still goes to the lab. If your shirt costs us more, we cover it.
            </li>
            <li>
              <strong>Pay {formatMoney(SWAP_HANDLING)} shipping &amp; handling.</strong> The donation from your first shirt
              covers the rest instead of going to the lab.
            </li>
          </ul>
          <p>
            <Link href="/exchange">Start a size swap</Link>. You&apos;ll need your email and order number. Not sure about
            sizing? <strong>Athletic fit</strong> is a modern, trimmer cut. <strong>Relaxed fit</strong> is roomier and
            heavier, for every body (dad bods included).
          </p>

          <h2>Double-check your address</h2>
          <p>
            If a package comes back because the address was incomplete or it went unclaimed, we&apos;re happy to resend it,
            but we&apos;ll need to charge shipping again.
          </p>

          <h2>Questions?</h2>
          <p>
            Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. A real person answers, usually the person who
            wrote the book. Or go back to the <Link href="/shop">shop</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
