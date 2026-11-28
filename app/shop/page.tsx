import type { Metadata } from "next";
import { ProductCard } from "@/components/ProductCard";
import { ShopNav } from "@/components/ShopNav";
import { collections, products, type CollectionId } from "@/lib/products";

export const metadata: Metadata = { title: "Shop" };

export default async function Shop({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  const active = collections.find((x) => x.id === c)?.id as CollectionId | undefined;
  const shown = active ? collections.filter((x) => x.id === active) : collections;

  return (
    <div className="wrap">
      <div className="page-head">
        <h1>Shop</h1>
        <p>Printed when you order, so nothing sits in a warehouse. 25% of profits go to rare disease research.</p>
      </div>
      <ShopNav active={active} />
      {shown.map((col) => (
        <section key={col.id} className="collection-block">
          <h2>{col.name}</h2>
          <p className="muted">{col.tagline}</p>
          <div className="grid">
            {products.filter((p) => p.collection === col.id).map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
