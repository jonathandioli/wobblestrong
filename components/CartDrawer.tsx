"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice, resolveLine } from "@/lib/products";
import { donationFor, formatMoney } from "@/lib/donation";
import { startCheckout } from "@/lib/commerce";
import { useCart } from "./CartProvider";
import { Tee } from "./Tee";
import { CrownMark } from "./Crown";

export function CartDrawer() {
  const { lines, open, setOpen, setQty, remove, subtotal } = useCart();
  const donation = lines.reduce((n, l) => {
    const r = resolveLine(l);
    return r ? n + donationFor(r.product, r.fit.id, r.size) * r.qty : n;
  }, 0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setMsg(null);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, setOpen]);

  async function checkout() {
    setBusy(true);
    setMsg(null);
    const r = await startCheckout(lines);
    setBusy(false);
    if ("url" in r) window.location.href = r.url;
    else setMsg(r.error);
  }

  return (
    <div className={`drawer-root ${open ? "is-open" : ""}`} aria-hidden={!open} inert={!open}>
      <div className="drawer-scrim" onClick={() => setOpen(false)} />
      <aside className="drawer" role="dialog" aria-label="Your bag" aria-modal="true">
        <div className="drawer-head">
          <h2>Your bag</h2>
          <button className="link-btn" onClick={() => setOpen(false)}>Close</button>
        </div>

        {lines.length === 0 ? (
          <div className="drawer-empty">
            <p>Nothing in here yet. Even the wobbliest journey starts with one shirt.</p>
            <Link href="/shop" className="btn btn-dark" onClick={() => setOpen(false)}>Shop the first drop</Link>
          </div>
        ) : (
          <>
            <ul className="drawer-lines">
              {lines.map((l, i) => {
                const r = resolveLine(l);
                if (!r) return null;
                const p = r.product;
                return (
                  <li key={`${l.slug}-${l.shade}-${l.size}-${l.variant}`}>
                    <Tee slug={l.slug} shade={l.shade} variant={l.variant} className="drawer-tee" />
                    <div className="drawer-line-info">
                      <Link href={`/shop/${p.slug}`} onClick={() => setOpen(false)} className="drawer-line-name">{p.name}</Link>
                      <div className="muted small">
                        {r.fit.name} · {r.shade.name} · {l.size}
                        {l.variant ? ` · ${l.variant}` : ""}
                      </div>
                      <div className="qty">
                        <button onClick={() => setQty(i, l.qty - 1)} aria-label="Decrease quantity">−</button>
                        <span>{l.qty}</span>
                        <button onClick={() => setQty(i, l.qty + 1)} aria-label="Increase quantity">+</button>
                        <button className="link-btn small" onClick={() => remove(i)}>Remove</button>
                      </div>
                    </div>
                    <div className="drawer-line-price">{formatPrice(r.unitPrice * l.qty)}</div>
                  </li>
                );
              })}
            </ul>
            <div className="drawer-foot">
              <div className="drawer-total">
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              <p className="drawer-give">
                <CrownMark size={20} color="var(--gold-2)" />
                <span>This order sends <strong>{formatMoney(donation)}</strong> to rare disease research.</span>
              </p>
              <p className="muted small">Shipping and tax at checkout.</p>
              <button className="btn btn-dark btn-block" onClick={checkout} disabled={busy}>
                {busy ? "One sec…" : "Checkout"}
              </button>
              {msg && <p className="drawer-msg" role="status">{msg}</p>}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
