"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { resolveLine } from "@/lib/products";

export type CartLine = {
  slug: string;
  /** Shade code; it also tells us the fit */
  shade: string;
  size: string;
  variant?: string;
  qty: number;
};

type Cart = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (o: boolean) => void;
  add: (line: CartLine) => void;
  setQty: (index: number, qty: number) => void;
  remove: (index: number) => void;
  clear: () => void;
};

const CartContext = createContext<Cart | null>(null);
const KEY = "ws-cart-v2"; // v2: lines carry a shade (fit + color) instead of a color

const same = (a: CartLine, b: CartLine) =>
  a.slug === b.slug && a.shade === b.shade && a.size === b.size && a.variant === b.variant;

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setLines((JSON.parse(raw) as CartLine[]).filter((l) => resolveLine(l)));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {}
  }, [lines, loaded]);

  const add = useCallback((line: CartLine) => {
    setLines((prev) => {
      const i = prev.findIndex((l) => same(l, line));
      if (i === -1) return [...prev, line];
      const next = [...prev];
      next[i] = { ...next[i], qty: next[i].qty + line.qty };
      return next;
    });
    setOpen(true);
  }, []);

  const setQty = useCallback((index: number, qty: number) => {
    setLines((prev) => (qty <= 0 ? prev.filter((_, i) => i !== index) : prev.map((l, i) => (i === index ? { ...l, qty } : l))));
  }, []);

  // Also wipes storage right away: child effects run before this provider's
  // load effect, so a clear on page load would otherwise be undone.
  const clear = useCallback(() => {
    try {
      localStorage.removeItem(KEY);
    } catch {}
    setLines([]);
  }, []);

  const remove = useCallback((index: number) => setLines((prev) => prev.filter((_, i) => i !== index)), []);

  const value = useMemo(() => {
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const subtotal = lines.reduce((n, l) => n + (resolveLine(l)?.unitPrice ?? 0) * l.qty, 0);
    return { lines, count, subtotal, open, setOpen, add, setQty, remove, clear };
  }, [lines, open, add, setQty, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
