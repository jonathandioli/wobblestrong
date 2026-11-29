// Downloads Printful mockups for a design into mockups/, ready for
// scripts/compose-mockups.mjs. Uses the same print files and placement as the
// products the sync created.
//
//   npm run printful:mockups -- duct-tape-mom --fit fitted            # ghost front (+ back if two-sided)
//   npm run printful:mockups -- duct-tape-mom --fit fitted --style flat
//
// --fit is athletic (default), fitted or relaxed. --style is ghost (default) or flat.
// Files land as mockups/<slug>[-<fit>]-<color>[-ghost|-back].png; athletic has
// no fit in the name. Then run: node scripts/compose-mockups.mjs
//
// Needs PRINTFUL_API_TOKEN, and the print files must already be on the live site.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fits, isDarkShirt, products, shadesFor, type Fit, type Shade } from "../lib/products.ts";

const require = createRequire(import.meta.url);
const sharp = require("../node_modules/sharp/dist/index.cjs");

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
if (!product || !fitId || !["ghost", "flat"].includes(style)) {
  console.log("Usage: npm run printful:mockups -- <product-slug> [--fit athletic|fitted|relaxed] [--style ghost|flat]");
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

type Printfile = { printfile_id: number; width: number; height: number };
type PrintfileInfo = { printfiles: Printfile[]; variant_printfiles: { variant_id: number; placements: Record<string, number> }[] };
type Task = { status: string; error?: string; mockups?: { placement: string; variant_ids: number[]; mockup_url: string; extra: { option: string; option_group: string; url: string }[] }[] };

// Same placement Printful uses by default: as wide as the print area, at the top.
async function position(file: string, area: Printfile) {
  const local = path.join("public", file.replace(/^https?:\/\/[^/]+/, ""));
  const { width = 1, height = 1 } = await sharp(local).metadata();
  const scale = Math.min(area.width / width, area.height / height);
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  return { area_width: area.width, area_height: area.height, width: w, height: h, top: 0, left: Math.round((area.width - w) / 2) };
}

const toSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const fitPart = fitId === "athletic" ? "" : `-${toSlug(fit.name)}`;

async function main() {
  const catalog = await pf<{ variants: { id: number; color: string; size: string }[] }>(`/products/${fit.catalogProductId}`);
  const info = await pf<PrintfileInfo>(`/mockup-generator/printfiles/${fit.catalogProductId}`);
  const printfile = (variantId: number, placement: string) => {
    const id = info.variant_printfiles.find((v) => v.variant_id === variantId)?.placements[placement];
    return info.printfiles.find((p) => p.printfile_id === id)!;
  };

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
    const taskFiles = [{ placement: "front", image_url: SITE + front, position: await position(front, printfile(v0, "front")) }];
    if (back) taskFiles.push({ placement: "back", image_url: SITE + back, position: await position(back, printfile(v0, "back")) });

    console.log(`Rendering ${list.map((l) => l.shade.name).join(", ")}...`);
    const { task_key } = await pf<{ task_key: string }>(`/mockup-generator/create-task/${fit.catalogProductId}`, {
      method: "POST",
      body: JSON.stringify({
        variant_ids: list.map((l) => l.variant),
        format: "png",
        width: 2000,
        option_groups: [style === "ghost" ? "Ghost" : "Flat"],
        options: back ? ["Front", "Back"] : ["Front"],
        files: taskFiles,
      }),
    });
    let task: Task;
    do {
      await sleep(4000);
      task = await pf<Task>(`/mockup-generator/task?task_key=${task_key}`);
    } while (task.status === "pending");
    if (task.status !== "completed") throw new Error(`Mockup task failed: ${task.error ?? task.status}`);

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

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
