"use client";

// Stand-in for Stripe Checkout while no Stripe key is set (see /api/checkout).
// Walks through the same steps so the flow can be tried end to end, but
// nothing is charged, sent or saved: the form fields never leave the browser.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { Tee } from "@/components/Tee";
import { formatPrice, resolveLine } from "@/lib/products";
import { SHIPPING } from "@/lib/shipping";

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export default function TestCheckout() {
  const { lines, subtotal } = useCart();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const shipping = subtotal * 100 >= SHIPPING.freeOverCents ? 0 : SHIPPING.standardCents / 100;

  function place(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    let order = "WS-";
    for (let i = 0; i < 6; i++) order += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
    router.push(`/order/success?test=${order}`);
  }

  if (lines.length === 0) {
    return (
      <section className="section">
        <div className="wrap prose" style={{ textAlign: "center" }}>
          <h1>Your bag is empty</h1>
          <p><Link href="/shop" className="btn btn-dark">Back to the shop</Link></p>
        </div>
      </section>
    );
  }

  return (
    <section className="section test-checkout">
      <div className="wrap">
        <p className="test-banner" role="note">
          <strong>Test checkout.</strong> Payments aren&apos;t connected yet, so nothing is charged and no order is placed.
        </p>
        <div className="test-grid">
          <form className="swap-form" onSubmit={place}>
            <h2 className="test-head">Contact</h2>
            <label>Email<input type="email" autoComplete="email" /></label>
            <label>Phone<input type="tel" autoComplete="tel" /></label>
            <h2 className="test-head">Shipping address</h2>
            <label>Full name<input autoComplete="name" /></label>
            <label>Address<input autoComplete="address-line1" /></label>
            <label>City<input autoComplete="address-level2" /></label>
            <div className="test-row">
              <label>State<input autoComplete="address-level1" /></label>
              <label>ZIP<input autoComplete="postal-code" inputMode="numeric" /></label>
            </div>
            <h2 className="test-head">Payment</h2>
            <p className="muted small">Card details go here once Stripe is connected. Fields are optional on this test page.</p>
            <button className="btn btn-dark swap-pay" disabled={busy}>
              {busy ? "One sec…" : `Place test order · $${(subtotal + shipping).toFixed(2)}`}
            </button>
          </form>

          <aside className="test-summary">
            <h2 className="test-head">Order summary</h2>
            <ul>
              {lines.map((l) => {
                const r = resolveLine(l);
                if (!r) return null;
                return (
                  <li key={`${l.slug}-${l.shade}-${l.size}-${l.variant}`}>
                    <Tee slug={l.slug} shade={l.shade} variant={l.variant} className="swap-tee" />
                    <span>
                      <strong>{r.product.name}</strong>
                      <span className="muted small">{[r.fit.name, r.shade.name, r.size, r.variant].filter(Boolean).join(" · ")} · Qty {r.qty}</span>
                    </span>
                    <span>{formatPrice(r.unitPrice * r.qty)}</span>
                  </li>
                );
              })}
            </ul>
            <dl>
              <dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd>
              <dt>Shipping</dt><dd>{shipping ? `$${shipping.toFixed(2)}` : "Free"}</dd>
              <dt>Tax</dt><dd className="muted">Calculated by Stripe</dd>
              <dt className="test-total">Total</dt><dd className="test-total">${(subtotal + shipping).toFixed(2)}</dd>
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
}
