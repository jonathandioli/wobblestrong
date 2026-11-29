// Creates the WobbleStrong products in Printful from lib/products.ts, giving
// every variant the same SKU the site sends at checkout.
//
//   npm run printful:sync              # dry run: shows what would be created
//   npm run printful:sync -- --apply   # actually creates them
//   npm run printful:sync -- --colors  # lists each blank's available colors
//   npm run printful:sync -- --apply --update   # also re-sends print files and
//                                               # placement to products that exist
//
// One Printful product per design, fit and design choice, e.g.
// "Wobble Strong (Athletic)" = WS01-A, "Tell My Wife (Relaxed, Kids)" = WS16-D-K.
//
// Needs PRINTFUL_API_TOKEN (and PRINTFUL_STORE_ID for account-level tokens) in
// .env.local, plus print files listed in printful/print-files.json.

import { readFileSync } from "node:fs";
import { fitOrder, fits, fitsFor, isDarkShirt, priceFor, products, shadesFor, skuFor, type FitInfo, type Shade } from "../lib/products.ts";
import { placedFile, printAreas, type Area } from "./placement.mts";

const BASE = process.env.PRINTFUL_API_BASE || "https://api.printful.com";
const args = new Set(process.argv.slice(2));
const APPLY = args.has("--apply");
const UPDATE = args.has("--update");
// --only <slug> limits the run to one design.
const argv = process.argv.slice(2);
const ONLY = argv.includes("--only") ? argv[argv.indexOf("--only") + 1] : undefined;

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
  // Rate limited: wait as long as Printful asks, then try again.
  if (res.status === 429) {
    const wait = Number(/after (\d+) seconds/.exec(body?.error?.message ?? "")?.[1] ?? 30);
    console.log(`  Printful asked us to wait ${wait}s...`);
    await new Promise((r) => setTimeout(r, (wait + 1) * 1000));
    return pf<T>(path, init);
  }
  if (!res.ok) throw Object.assign(new Error(`Printful ${res.status} on ${path}: ${body?.error?.message ?? res.statusText}`), { status: res.status });
  return body?.result as T;
}

const pickFile = (ref: FileRef | undefined, shade: Shade) => (!ref ? undefined : typeof ref === "string" ? ref : isDarkShirt(shade.hex) ? ref.onDark : ref.onLight);

function url(ref: FileRef | undefined, shade: Shade): string | undefined {
  const u = pickFile(ref, shade);
  if (!u) return undefined;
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
  const area = await printAreas(pf, fit.catalogProductId);
  return { fit, catalog, available, area };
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
      const missing = fit.sizes.filter((size) => !catalog.variants.some((v) => v.color === s.printful && v.size === (fit.printfulSizes?.[size] ?? size)));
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
  // Print files with the placement baked in, one per art file and print area.
  const placed = new Map<string, Promise<{ path: string; changed: boolean }>>();
  const place = (file: string, a: Area, opts: FitInfo["print"]) => {
    const key = `${file}|${a.width}x${a.height}@${a.dpi}|${JSON.stringify(opts ?? {})}`;
    if (!placed.has(key)) placed.set(key, placedFile(file, a, opts));
    return placed.get(key)!;
  };
  // Nothing is sent to Printful until every placed file is checked.
  const writes: (() => Promise<void>)[] = [];

  for (const p of products) {
    if (ONLY && p.slug !== ONLY) continue;
    const files = printFiles[p.slug];
    const options: (string | undefined)[] = p.variants ? p.variants.options : [undefined];

    for (const { fit, catalog, area } of catalogs) {
      if (!fitsFor(p).includes(fit.id)) continue;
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

        // Placed print files (scripts/placement.mts), so prints match the photos.
        const syncVariants = [];
        for (const shade of shadesFor(p, fit.id)) {
          for (const size of fit.sizes) {
            const variant = catalog.variants.find((v) => v.color === shade.printful && v.size === (fit.printfulSizes?.[size] ?? size))!;
            const front = await place(pickFile(f.front, shade)!, area(variant.id, fit.placement ?? "front"), fit.print);
            const fileList: { type: string; url: string }[] = [{ type: "default", url: url(front.path, shade)! }];
            if (f.back) {
              const back = await place(pickFile(f.back, shade)!, area(variant.id, "back"), fit.print);
              fileList.push({ type: "back", url: url(back.path, shade)! });
            }
            const sku = skuFor(p, shade.code, size, option);
            syncVariants.push({ external_id: sku, sku, variant_id: variant.id, retail_price: priceFor(p, fit.id, size).toFixed(2), files: fileList });
          }
        }

        let exists = false;
        try {
          await pf(`/store/products/@${externalId}`);
          exists = true;
        } catch (e) {
          if ((e as { status?: number }).status !== 404) throw e;
        }
        if (exists && UPDATE) {
          console.log(`  ${APPLY ? "update" : "would update"} ${label} (${externalId}): print files and placement on ${syncVariants.length} variants`);
          if (APPLY) writes.push(async () => {
            for (const v of syncVariants) await pf(`/store/variants/@${v.external_id}`, { method: "PUT", body: JSON.stringify({ files: v.files }) });
          });
          continue;
        }
        if (exists) {
          console.log(`  exists ${label} (${externalId}), leaving it alone (add --update to re-send print files)`);
          continue;
        }

        console.log(`  ${APPLY ? "create" : "would create"} ${label} (${externalId}): ${syncVariants.length} variants`);
        if (APPLY) writes.push(async () => {
          await pf(`/store/products`, {
            method: "POST",
            body: JSON.stringify({ sync_product: { external_id: externalId, name: label }, sync_variants: syncVariants }),
          });
          created++;
        });
      }
    }
  }

  // Printful downloads print files from the live site, so new or changed placed
  // files have to be deployed first.
  const fresh = (await Promise.all(placed.values())).filter((f) => f.changed);
  if (fresh.length) {
    console.log(`\nMade or updated ${fresh.length} placed print file(s):\n${fresh.map((f) => `  public${f.path}`).join("\n")}`);
    console.log("Commit and deploy them, then run this again." + (APPLY ? " Nothing was sent to Printful." : ""));
    return;
  }
  for (const write of writes) await write();
  console.log(`\nDone.${APPLY ? ` Created ${created} products.` : ""} Check mockups in the Printful dashboard before launch.`);
}

main().catch((e) => {
  console.error(e.message ?? e);
  process.exit(1);
});
