// Creates the WobbleStrong products in Printful from lib/products.ts, giving
// every variant the same SKU the site sends at checkout.
//
//   npm run printful:sync              # dry run: shows what would be created
//   npm run printful:sync -- --apply   # actually creates them
//   npm run printful:sync -- --colors  # lists each blank's available colors
//
// One Printful product per design, fit and design choice, e.g.
// "Wobble Strong (Athletic fit)" = WS01-A, "Tell My Wife (Dad bod fit, Kids)" = WS16-D-K.
//
// Needs PRINTFUL_API_TOKEN (and PRINTFUL_STORE_ID for account-level tokens) in
// .env.local, plus print files listed in printful/print-files.json.

import { readFileSync } from "node:fs";
import { fitOrder, fits, isDarkShirt, priceFor, products, shadesFor, skuFor, type FitInfo, type Shade } from "../lib/products.ts";

const BASE = process.env.PRINTFUL_API_BASE || "https://api.printful.com";
const args = new Set(process.argv.slice(2));
const APPLY = args.has("--apply");

// A print file is either one image for every shirt, or two versions:
// onDark (light ink, for dark shirts) and onLight (dark ink, for light shirts).
type FileRef = string | { onDark: string; onLight: string };
type Files = { front?: FileRef; back?: FileRef; variants?: Record<string, { front?: FileRef; back?: FileRef }> };
const printFiles = JSON.parse(readFileSync("printful/print-files.json", "utf8")) as Record<string, Files>;

async function pf<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!process.env.PRINTFUL_API_TOKEN) throw new Error("PRINTFUL_API_TOKEN is not set (add it to .env.local)");
  const headers: Record<string, string> = { Authorization: `Bearer ${process.env.PRINTFUL_API_TOKEN}`, "Content-Type": "application/json" };
  if (process.env.PRINTFUL_STORE_ID) headers["X-PF-Store-Id"] = process.env.PRINTFUL_STORE_ID;
  const res = await fetch(`${BASE}${path}`, { ...init, headers });
  const body = (await res.json().catch(() => null)) as { result?: T; error?: { message?: string } } | null;
  if (!res.ok) throw Object.assign(new Error(`Printful ${res.status} on ${path}: ${body?.error?.message ?? res.statusText}`), { status: res.status });
  return body?.result as T;
}

function url(ref: FileRef | undefined, shade: Shade): string | undefined {
  if (!ref) return undefined;
  const u = typeof ref === "string" ? ref : isDarkShirt(shade.hex) ? ref.onDark : ref.onLight;
  if (/^https?:\/\//.test(u)) return u;
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (!site || site.includes("localhost")) throw new Error(`"${u}" is a relative path, so NEXT_PUBLIC_SITE_URL must be your public site URL (Printful has to download it)`);
  return site.replace(/\/$/, "") + (u.startsWith("/") ? u : `/${u}`);
}

type CatalogVariant = { id: number; color: string; size: string };
type Catalog = { product: { title: string }; variants: CatalogVariant[] };

async function loadCatalog(fit: FitInfo) {
  const catalog = await pf<Catalog>(`/products/${fit.catalogProductId}`);
  const available = [...new Set(catalog.variants.map((v) => v.color))].sort();
  return { fit, catalog, available };
}

async function main() {
  const catalogs = await Promise.all(fitOrder.map((f) => loadCatalog(fits[f])));

  if (args.has("--colors")) {
    for (const c of catalogs) console.log(`${c.fit.name}: ${c.catalog.product.title}\n  ${c.available.join("\n  ")}\n`);
    return;
  }

  // Check every color name and size before doing anything.
  let bad = false;
  for (const { fit, catalog, available } of catalogs) {
    for (const s of fit.shades) {
      if (!available.includes(s.printful)) {
        console.error(`${fit.name}: "${s.printful}" isn't a color on ${catalog.product.title}`);
        bad = true;
        continue;
      }
      const missing = fit.sizes.filter((size) => !catalog.variants.some((v) => v.color === s.printful && v.size === size));
      if (missing.length) {
        console.error(`${fit.name}: ${s.printful} isn't offered in ${missing.join(", ")}`);
        bad = true;
      }
    }
  }
  if (bad) {
    console.error("Fix lib/products.ts first. Run with --colors to see the real names.");
    process.exit(1);
  }

  console.log(`${APPLY ? "Creating" : "Dry run (add --apply to create)"}\n`);
  let created = 0;

  for (const p of products) {
    const files = printFiles[p.slug];
    const options: (string | undefined)[] = p.variants ? p.variants.options : [undefined];

    for (const { fit, catalog } of catalogs) {
      for (const option of options) {
        const f = option ? files?.variants?.[option] : files;
        const label = `${p.name} (${[fit.name, option].filter(Boolean).join(", ")})`;
        const externalId = [p.code, fit.code, option?.[0].toUpperCase()].filter(Boolean).join("-");

        if (!f?.front) {
          console.log(`  skip  ${label}: no front print file in printful/print-files.json`);
          continue;
        }
        if (p.hasBack && !f.back) {
          console.log(`  skip  ${label}: needs a back print file too`);
          continue;
        }

        const syncVariants = shadesFor(p, fit.id).flatMap((shade) =>
          fit.sizes.map((size) => {
            const variant = catalog.variants.find((v) => v.color === shade.printful && v.size === size)!;
            const fileList: { type?: string; url: string }[] = [{ url: url(f.front, shade)! }];
            if (f.back) fileList.push({ type: "back", url: url(f.back, shade)! });
            const sku = skuFor(p, shade.code, size, option);
            return { external_id: sku, sku, variant_id: variant.id, retail_price: priceFor(p, fit.id, size).toFixed(2), files: fileList };
          }),
        );

        let exists = false;
        try {
          await pf(`/store/products/@${externalId}`);
          exists = true;
        } catch (e) {
          if ((e as { status?: number }).status !== 404) throw e;
        }
        if (exists) {
          console.log(`  exists ${label} (${externalId}), leaving it alone`);
          continue;
        }

        console.log(`  ${APPLY ? "create" : "would create"} ${label} (${externalId}): ${syncVariants.length} variants`);
        if (APPLY) {
          await pf(`/store/products`, {
            method: "POST",
            body: JSON.stringify({ sync_product: { external_id: externalId, name: label }, sync_variants: syncVariants }),
          });
          created++;
        }
      }
    }
  }
  console.log(`\nDone.${APPLY ? ` Created ${created} products.` : ""} Check mockups in the Printful dashboard before launch.`);
}

main().catch((e) => {
  console.error(e.message ?? e);
  process.exit(1);
});
