import Link from "next/link";
import { findShade, fitsFor, formatPrice, isDarkShirt, mainFit, shadesFor, type Product } from "@/lib/products";
import { Tee } from "./Tee";

export function ProductCard({ product }: { product: Product }) {
  const shade = findShade(product.shade)!.shade;
  const swatches = shadesFor(product, mainFit(product));
  const tees = fitsFor(product).length;
  return (
    <Link href={`/shop/${product.slug}`} className="card">
      <div className="card-img" style={{ background: isDarkShirt(shade.hex) ? "var(--paper-2)" : "var(--paper-3)" }}>
        <Tee slug={product.slug} shade={shade.code} className="card-tee" label={product.name} />
        {product.hasBack && <span className="card-flag">Front + back</span>}
      </div>
      <div className="card-body">
        <div className="card-name">{product.name}</div>
        <div className="card-price">{formatPrice(product.price)}</div>
      </div>
      <div className="card-swatches" aria-label={`${swatches.length} ${swatches.length === 1 ? "color" : "colors"}${tees > 1 ? `, ${tees} styles` : ""}`}>
        {swatches.map((s) => (
          <span key={s.code} className="swatch-dot" style={{ background: s.hex }} title={s.name} />
        ))}
      </div>
    </Link>
  );
}
