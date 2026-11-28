"use client";

import { useState, type FormEvent } from "react";
import { formatMoney, SWAP_HANDLING, SWAP_KEEP_DONATION } from "@/lib/donation";
import type { Fit } from "@/lib/products";
import { Tee } from "./Tee";

type Item = {
  sku: string;
  slug: string;
  name: string;
  fit: Fit;
  fitName: string;
  shade: string;
  shadeName: string;
  size: string;
  variant?: string;
  sizes: string[];
  remaining: number;
  donation: number;
};

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Something went wrong. Try again.");
  return data as T;
}

export function SizeSwap({ initialOrder = "" }: { initialOrder?: string }) {
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState(initialOrder);
  const [items, setItems] = useState<Item[] | null>(null);
  const [sku, setSku] = useState<string>("");
  const [size, setSize] = useState<string>("");
  const [option, setOption] = useState<"cost" | "donation">("cost");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function find(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const data = await post<{ order: string; items: Item[] }>("/api/exchange/lookup", { email, order });
      setOrder(data.order);
      setItems(data.items);
      const first = data.items.find((i) => i.remaining > 0);
      setSku(first?.sku ?? "");
      setSize("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function pay() {
    setBusy(true);
    setError(null);
    try {
      const { url } = await post<{ url: string }>("/api/exchange/checkout", { email, order, sku, size, option });
      window.location.href = url;
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  if (!items) {
    return (
      <form className="swap-form" onSubmit={find}>
        <label>
          Email you ordered with
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Order number
          <input required placeholder="WS-XXXXXX" value={order} onChange={(e) => setOrder(e.target.value)} autoCapitalize="characters" />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn-dark" disabled={busy}>{busy ? "Looking…" : "Find my order"}</button>
      </form>
    );
  }

  const item = items.find((i) => i.sku === sku);

  return (
    <div className="swap">
      <p className="muted">
        Order {order}.{" "}
        <button className="link-btn" onClick={() => { setItems(null); setError(null); }}>Look up a different order</button>
      </p>

      <div className="opt">
        <div className="opt-label">Which shirt?</div>
        <div className="swap-items">
          {items.map((i) => (
            <button key={i.sku} className="swap-item" aria-pressed={sku === i.sku} disabled={i.remaining < 1} onClick={() => { setSku(i.sku); setSize(""); }}>
              <Tee slug={i.slug} shade={i.shade} variant={i.variant} className="swap-tee" />
              <span>
                <strong>{i.name}</strong>
                <span className="muted small">{[i.fitName, i.shadeName, i.size, i.variant].filter(Boolean).join(" · ")}</span>
                {i.remaining < 1 && <span className="small">Already swapped</span>}
              </span>
            </button>
          ))}
        </div>
      </div>

      {item && (
        <div className="opt">
          <div className="opt-label">New size <span>You have {item.size}</span></div>
          <div className="chips">
            {item.sizes.filter((s) => s !== item.size).map((s) => (
              <button key={s} className="chip" aria-pressed={size === s} onClick={() => setSize(s)}>{s}</button>
            ))}
          </div>
        </div>
      )}

      {item && size && (
        <>
          <div className="opt">
            <div className="opt-label">How would you like to cover it?</div>
            <div className="swap-options">
              <button className="fit-card" aria-pressed={option === "cost"} onClick={() => setOption("cost")}>
                <span className="fit-name">Keep the donation <span>{formatMoney(SWAP_KEEP_DONATION)}</span></span>
                <span className="fit-short">
                  About what it costs us to print and ship your new shirt. Your original{" "}
                  <strong>{formatMoney(item.donation)}</strong> still goes to the lab, and we cover anything extra.
                </span>
              </button>
              <button className="fit-card" aria-pressed={option === "donation"} onClick={() => setOption("donation")}>
                <span className="fit-name">Use the donation <span>{formatMoney(SWAP_HANDLING)}</span></span>
                <span className="fit-short">
                  Just shipping &amp; handling. The {formatMoney(item.donation)} donation from your first shirt covers the
                  rest instead of going to the lab.
                </span>
              </button>
            </div>
          </div>
          <p className="muted small">
            We&apos;ll print a new {size} and ship it to you. Keep the first one, or pass it on to someone it fits.
          </p>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-dark swap-pay" disabled={busy} onClick={pay}>
            {busy ? "One sec…" : `Continue to payment · ${formatMoney(option === "cost" ? SWAP_KEEP_DONATION : SWAP_HANDLING)}`}
          </button>
        </>
      )}
      {error && !(item && size) && <p className="form-error" role="alert">{error}</p>}
    </div>
  );
}
