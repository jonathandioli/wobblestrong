import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductBuy } from "@/components/ProductBuy";
import { ProductCard } from "@/components/ProductCard";
import { ShopNav } from "@/components/ShopNav";
import { getCollection, getProduct, listed, products } from "@/lib/products";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProduct((await params).slug);
  return p ? { title: p.name, description: `${p.blurb} ${p.story}`.slice(0, 160), ...(p.hidden && { robots: { index: false } }) } : {};
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  const col = getCollection(product.collection);
  const related = listed.filter((p) => p.collection === product.collection && p.slug !== product.slug).slice(0, 4);

  return (
    <div className="wrap">
      <ShopNav active={col.id} back={{ href: `/shop?c=${col.id}`, label: `Back to ${col.name}` }} />
      <ProductBuy product={product} />
      {related.length > 0 && (
        <section className="collection-block">
          <div className="section-head">
            <h2>More from {col.name}</h2>
            <Link href={`/shop?c=${col.id}`} className="btn btn-ghost">See all</Link>
          </div>
          <div className="grid">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
