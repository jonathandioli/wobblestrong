// Where a design sits on the shirt. Shared by printful-sync (what gets printed)
// and printful-mockups (the photos), so the photos always match the print.
//
// Printful's print area starts just under the collar. Art is scaled to
// ART_WIDTH of the area's width (less if it's tall), centered, and dropped
// TOP_GAP_INCHES below the top of the area on every shirt. That's about 10"
// wide on the 12" unisex area and 8.5" on the 10" women's area, 3" down.
export const ART_WIDTH = 0.85;
export const TOP_GAP_INCHES = 3;

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const sharp = require("../node_modules/sharp/dist/index.cjs");

export type Area = { width: number; height: number; dpi: number };
/** Per-blank overrides, from FitInfo.print in lib/products.ts. */
export type PrintOpts = { topInches?: number; widthShare?: number; middle?: boolean };
export type Position = { area_width: number; area_height: number; width: number; height: number; top: number; left: number; limit_to_print_area: boolean };

/** Pixel size of a print file, read from public/ (e.g. "/print/duct-tape-mom.png"). */
export async function imageSize(file: string) {
  const local = path.join("public", file.replace(/^https?:\/\/[^/]+/, ""));
  if (!fs.existsSync(local)) throw new Error(`Print file ${local} isn't in public/, so its size can't be read`);
  const { width = 1, height = 1 } = await sharp(local).metadata();
  return { width, height };
}

export function position(img: { width: number; height: number }, area: Area, opts: PrintOpts = {}): Position {
  const top = Math.round(area.dpi * (opts.topInches ?? TOP_GAP_INCHES));
  const scale = Math.min((area.width * (opts.widthShare ?? ART_WIDTH)) / img.width, (area.height - top) / img.height);
  const width = Math.round(img.width * scale);
  const height = Math.round(img.height * scale);
  // middle: centered top to bottom too (mug wraps on taller mugs).
  return { area_width: area.width, area_height: area.height, width, height, top: opts.middle ? Math.round((area.height - height) / 2) : top, left: Math.round((area.width - width) / 2), limit_to_print_area: true };
}

type PrintfileInfo = {
  printfiles: { printfile_id: number; width: number; height: number; dpi: number }[];
  variant_printfiles: { variant_id: number; placements: Record<string, number> }[];
};

/** Print area (in Printful's pixels) for each catalog variant and placement. */
export async function printAreas(pf: <T>(p: string) => Promise<T>, catalogProductId: number) {
  const info = await pf<PrintfileInfo>(`/mockup-generator/printfiles/${catalogProductId}`);
  return (variantId: number, placement: string): Area => {
    const id = info.variant_printfiles.find((v) => v.variant_id === variantId)?.placements[placement];
    const file = info.printfiles.find((p) => p.printfile_id === id);
    if (!file) throw new Error(`No ${placement} print area for variant ${variantId}`);
    return { width: file.width, height: file.height, dpi: file.dpi };
  };
}

// Printful keeps only the file on a saved product and ignores any position
// sent with it, then fits the file to the print area. So the placement is
// baked into the file: a transparent canvas the exact shape of the print area,
// with the art already where position() puts it. The photos (made with
// position() and the original file) then match the print exactly.
const PLACED_DPI = 300;

/**
 * Public path of the placed print file for a print area, e.g.
 * "/print/placed/duct-tape-mom-12x16in.png". Writes it into public/ when it's
 * missing or out of date; `changed` says it has to be deployed before Printful
 * can download it.
 */
export async function placedFile(file: string, area: Area, opts: PrintOpts = {}) {
  const src = path.join("public", file.replace(/^https?:\/\/[^/]+/, ""));
  const inches = (px: number) => Math.round((px / area.dpi) * 100) / 100;
  // Non-default placements get their own file (kids and women's share a print area size).
  const custom = opts.topInches !== undefined || opts.widthShare !== undefined;
  const tag = custom ? `-top${opts.topInches ?? TOP_GAP_INCHES}-w${Math.round((opts.widthShare ?? ART_WIDTH) * 100)}` : "";
  const name = `${path.parse(src).name}-${inches(area.width)}x${inches(area.height)}in${tag}.png`;
  const publicPath = `/print/placed/${name}`;
  const out = path.join("public", publicPath);

  const k = PLACED_DPI / area.dpi;
  const pos = position(await imageSize(file), area, opts);
  const art = await sharp(src).resize(Math.round(pos.width * k), Math.round(pos.height * k), { kernel: "lanczos3" }).png().toBuffer();
  const png = await sharp({ create: { width: Math.round(area.width * k), height: Math.round(area.height * k), channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: art, left: Math.round(pos.left * k), top: Math.round(pos.top * k) }])
    .withMetadata({ density: PLACED_DPI })
    .png({ compressionLevel: 9 })
    .toBuffer();

  const changed = !fs.existsSync(out) || !fs.readFileSync(out).equals(png);
  if (changed) {
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, png);
  }
  return { path: publicPath, changed };
}
