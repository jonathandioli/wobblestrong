// Downloads Printful mockups for a design into mockups/, ready for
// scripts/compose-mockups.mjs. Uses the same print files and placement
// (scripts/placement.mts) as the products the sync creates.
//
//   npm run printful:mockups -- duct-tape-mom --fit fitted            # ghost front (+ back if two-sided)
//   npm run printful:mockups -- duct-tape-mom --fit fitted --style flat
//
// --fit is athletic (default), fitted, relaxed, hoodie, kids or mug. --style is ghost (default) or flat.
// Mugs: --style sides (handle left and right) or lifestyle. Mug photos skip
// compose-mockups: they're saved straight to public/products and listed in
// lib/photos-mugs.json.
// Files land as mockups/<slug>[-<fit>]-<color>[-ghost|-back].png; athletic has
// no fit in the name. Then run: node scripts/compose-mockups.mjs
//
// Needs PRINTFUL_API_TOKEN, and the print files must already be on the live site.

import fs from "node:fs";
import path from "node:path";
import { fits, isDarkShirt, products, shadesFor, type Fit, type Shade } from "../lib/products.ts";
import { createRequire } from "node:module";
import { imageSize, position, printAreas } from "./placement.mts";

const BASE = process.env.PRINTFUL_API_BASE || "https://api.printful.com";
const SITE = (process.env.MOCKUP_SITE_URL || "https://wobblestrong.vercel.app").replace(/\/$/, "");
const argv = process.argv.slice(2);
const flag = (name: string, fallback: string) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : fallback;
};
const slug = argv.find((a, i) => !a.startsWith("--") && !argv[i - 1]?.startsWith("--"));
const fitArg = flag("fit", "athletic");
const style = flag("style", "ghost");
const fitId = (Object.keys(fits) as Fit[]).find((f) => f === fitArg || fits[f].name.toLowerCase() === fitArg);
const product = products.find((p) => p.slug === slug);
const isMug = fitId === "mug";
if (!product || !fitId || !(isMug ? ["sides", "lifestyle"] : ["ghost", "flat"]).includes(style)) {
  console.log("Usage: npm run printful:mockups -- <product-slug> [--fit athletic|fitted|relaxed|hoodie|kids] [--style ghost|flat]");
  console.log("       npm run printful:mockups -- <mug-slug> --fit mug --style sides|lifestyle");
  process.exit(1);
}
const fit = fits[fitId];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function pf<T>(p: string, init: RequestInit = {}): Promise<T> {
  if (!process.env.PRINTFUL_API_TOKEN) throw new Error("PRINTFUL_API_TOKEN is not set (add it to .env.local)");
  for (;;) {
    const res = await fetch(`${BASE}${p}`, {
      ...init,
      headers: { Authorization: `Bearer ${process.env.PRINTFUL_API_TOKEN}`, "Content-Type": "application/json" },
    });
    const body = (await res.json().catch(() => null)) as { result?: T; error?: { message?: string } } | null;
    // The mockup generator allows only a few tasks a minute; wait it out.
    if (res.status === 429) {
      const wait = Number(/after (\d+) seconds/.exec(body?.error?.message ?? "")?.[1] ?? 30);
      console.log(`  Printful asked us to wait ${wait}s...`);
      await sleep((wait + 1) * 1000);
      continue;
    }
    if (!res.ok) throw new Error(`Printful ${res.status} on ${p}: ${body?.error?.message ?? res.statusText}`);
    return body?.result as T;
  }
}

type FileRef = string | { onDark: string; onLight: string };
const printFiles = JSON.parse(fs.readFileSync("printful/print-files.json", "utf8")) as Record<string, { front?: FileRef; back?: FileRef }>;
const files = printFiles[product.slug];
if (!files?.front) throw new Error(`No front print file for ${product.slug} in printful/print-files.json`);
const pick = (ref: FileRef | undefined, shade: Shade) => (!ref ? undefined : typeof ref === "string" ? ref : isDarkShirt(shade.hex) ? ref.onDark : ref.onLight);

type Task = { status: string; error?: string; mockups?: { placement: string; variant_ids: number[]; mockup_url: string; extra: { option: string; option_group: string; url: string }[] }[] };

const toSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const fitPart = fitId === "athletic" ? "" : `-${toSlug(fit.name)}`;

async function main() {
  const catalog = await pf<{ variants: { id: number; color: string; size: string }[] }>(`/products/${fit.catalogProductId}`);
  const area = await printAreas(pf, fit.catalogProductId);

  // One mockup per color (a medium; every size looks the same). Colors that use
  // the same print files go in one task.
  const groups = new Map<string, { shade: Shade; variant: number }[]>();
  for (const shade of shadesFor(product!, fitId!)) {
    const variant = catalog.variants.find((v) => v.color === shade.printful && v.size === "M") ?? catalog.variants.find((v) => v.color === shade.printful);
    if (!variant) throw new Error(`${shade.printful} isn't on ${fit.blank}`);
    const key = [pick(files.front, shade), pick(files.back, shade)].join("|");
    groups.set(key, [...(groups.get(key) ?? []), { shade, variant: variant.id }]);
  }

  fs.mkdirSync("mockups", { recursive: true });
  for (const [key, list] of groups) {
    const [front, back] = key.split("|");
    const v0 = list[0].variant;
    const placement = fit.placement ?? "front";
    const taskFiles = [{ placement, image_url: SITE + front, position: position(await imageSize(front), area(v0, placement), fit.print) }];
    if (back) taskFiles.push({ placement: "back", image_url: SITE + back, position: position(await imageSize(back), area(v0, "back"), fit.print) });

    console.log(`Rendering ${list.map((l) => l.shade.name).join(", ")}...`);
    const { task_key } = await pf<{ task_key: string }>(`/mockup-generator/create-task/${fit.catalogProductId}`, {
      method: "POST",
      body: JSON.stringify({
        variant_ids: list.map((l) => l.variant),
        format: "png",
        width: 2000,
        ...(isMug
          ? style === "sides"
            ? { option_groups: ["Default"], options: ["Handle on Left", "Handle on Right"] }
            : { option_groups: ["Lifestyle", "Lifestyle 2", "Lifestyle 3"] }
          : { option_groups: [style === "ghost" ? "Ghost" : "Flat"], options: back ? ["Front", "Back"] : ["Front"] }),
        files: taskFiles,
      }),
    });
    let task: Task;
    do {
      await sleep(4000);
      task = await pf<Task>(`/mockup-generator/task?task_key=${task_key}`);
    } while (task.status === "pending");
    if (task.status !== "completed") throw new Error(`Mockup task failed: ${task.error ?? task.status}`);

    if (isMug) {
      await saveMugPhotos(task, list);
      continue;
    }
    for (const { shade, variant } of list) {
      const wanted = style === "ghost" ? ["front", ...(back ? ["back"] : [])] : ["front"];
      for (const view of wanted) {
        // Printful returns each view either as the main mockup or as an "extra".
        const urls = task.mockups!.filter((m) => m.variant_ids.includes(variant)).flatMap((m) => [
          { view: m.placement, url: m.mockup_url },
          ...(m.extra ?? []).map((e) => ({ view: e.option.toLowerCase(), url: e.url })),
        ]);
        const url = urls.find((u) => u.view === view)?.url;
        if (!url) {
          console.log(`  no ${view} mockup for ${shade.name}`);
          continue;
        }
        const suffix = style === "flat" ? (view === "back" ? "-back" : "") : view === "back" ? "-back" : "-ghost";
        const out = path.join("mockups", `${product!.slug}${fitPart}-${toSlug(shade.name)}${suffix}.png`);
        fs.writeFileSync(out, Buffer.from(await (await fetch(url)).arrayBuffer()));
        console.log(`  saved ${out}`);
      }
    }
  }
  console.log("\nDone. Next: node scripts/compose-mockups.mjs");
}

// Mug photos: every view Printful returned, straight onto the product page.
async function saveMugPhotos(task: Task, list: { shade: Shade; variant: number }[]) {
  const sharp = createRequire(import.meta.url)("../node_modules/sharp/dist/index.cjs");
  const manifestFile = "lib/photos-mugs.json";
  const manifest = JSON.parse(fs.readFileSync(manifestFile, "utf8")) as Record<string, Record<string, string[]>>;
  for (const { shade, variant } of list) {
    // The main mockup is the first view asked for (handle on right, or the
    // first lifestyle shot); only the extras say which view they are.
    const views = task.mockups!.filter((m) => m.variant_ids.includes(variant)).flatMap((m) => [
      { option: style === "sides" ? "Handle on Right" : "", url: m.mockup_url },
      ...(m.extra ?? []).map((e) => ({ option: e.option, url: e.url })),
    ]);
    const seen = new Set<string>();
    for (const [i, v] of views.entries()) {
      const scene = style === "sides" ? toSlug(v.option) : `lifestyle-${i + 1}`;
      if (seen.has(scene) || (style === "sides" && !scene.startsWith("handle"))) continue;
      seen.add(scene);
      const raw = Buffer.from(await (await fetch(v.url)).arrayBuffer());
      fs.writeFileSync(path.join("mockups", `${product!.slug}-${toSlug(shade.name)}-${scene}.png`), raw);
      const dir = path.join("public/products", product!.slug, shade.code);
      fs.mkdirSync(dir, { recursive: true });
      await sharp(raw).flatten({ background: "#ffffff" }).resize(1400, 1400, { fit: "inside" }).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(dir, `${scene}.jpg`));
      const scenes = ((manifest[product!.slug] ??= {})[shade.code] ??= []);
      if (!scenes.includes(scene)) scenes.push(scene);
      console.log(`  saved ${dir}/${scene}.jpg`);
    }
    // QR code side first (handle on right), then the logo side, then lifestyle shots.
    const rank = (s: string) => (s === "handle-on-right" ? 0 : s === "handle-on-left" ? 1 : 2);
    manifest[product!.slug][shade.code].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
  }
  fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + "\n");
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
