"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { collections, type CollectionId } from "@/lib/products";

/**
 * Section tabs for the shop. On a product page, pass `back` to show a link to
 * the shirt's section; its tab is highlighted so you can see where you are.
 */
export function ShopNav({ active, back }: { active?: CollectionId; back?: { href: string; label: string } }) {
  const ref = useRef<HTMLElement>(null);

  // On phones the tabs scroll sideways; bring the current one into view.
  useEffect(() => {
    const nav = ref.current;
    const tab = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && tab && nav.scrollWidth > nav.clientWidth) {
      nav.scrollLeft = tab.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2;
    }
  }, [active]);

  return (
    <div className="shop-nav">
      {back && (
        <Link href={back.href} className="shop-back">
          <span aria-hidden="true">←</span> {back.label}
        </Link>
      )}
      <nav ref={ref} className="filters" aria-label="Shop sections">
        <Link href="/shop" className="filter" aria-current={!active ? "page" : undefined}>All shirts</Link>
        {collections.map((col) => (
          <Link key={col.id} href={`/shop?c=${col.id}`} className="filter" aria-current={active === col.id ? "page" : undefined}>
            {col.name}
          </Link>
        ))}
      </nav>
    </div>
  );
}
