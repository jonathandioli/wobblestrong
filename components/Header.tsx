"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { useCart } from "./CartProvider";

const nav = [
  { href: "/shop", label: "Shop" },
  { href: "/story", label: "The Story" },
  { href: "/book", label: "The Book" },
  { href: "/cause", label: "The Cause" },
];

export function Header() {
  const { count, setOpen } = useCart();
  const path = usePathname();
  const [menu, setMenu] = useState(false);

  useEffect(() => setMenu(false), [path]);

  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Link href="/" className="header-logo" aria-label="Wobble Strong home">
          <Logo tone="charcoal" priority />
        </Link>
        <nav className={`header-nav ${menu ? "is-open" : ""}`} aria-label="Main">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={path.startsWith(n.href) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <button className="bag-btn" onClick={() => setOpen(true)} aria-label={`Open bag, ${count} items`}>
            Bag <span className="bag-count">{count}</span>
          </button>
          <button className="menu-btn" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label="Menu">
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
