import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/site";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <Logo tone="cream" className="footer-logo" />
          <p className="footer-tag">Everybody wobbles. Keep moving.</p>
        </div>
        <div>
          <h3>Shop</h3>
          <Link href="/shop?c=wobblestrong">WobbleStrong</Link>
          <Link href="/shop?c=still-moving">Still Moving</Link>
          <Link href="/shop?c=dad-jokes">Dad Jokes</Link>
        </div>
        <div>
          <h3>About</h3>
          <Link href="/story">The Story</Link>
          <Link href="/book">The Book</Link>
          <Link href="/cause">The Cause</Link>
        </div>
        <div>
          <h3>Help</h3>
          <Link href="/shipping">Shipping &amp; returns</Link>
          <Link href="/exchange">Swap a size</Link>
          <a href={`mailto:${CONTACT_EMAIL}`}>Contact</a>
        </div>
      </div>
      <div className="wrap footer-base">
        <p>© {new Date().getFullYear()} WobbleStrong</p>
        <p>25% of profits fund rare disease research.</p>
      </div>
    </footer>
  );
}
