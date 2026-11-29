// Drops every cut-out shirt in mockups/ onto every scene in scenes/.
//
//   node scripts/compose-mockups.mjs
//
// mockups/  transparent PNGs from Printful, named <product-slug>[-<fit>]-<color>.png,
//           e.g. duct-tape-mom-black-heather.png (the flat-lay: goes on every scene).
//           Athletic needs no fit; others say it: duct-tape-mom-fitted-black-ghost.png.
//           scripts/printful-mockups.mts downloads these with the right names.
//           Add -ghost or -back for those views (studio backdrop only):
//           duct-tape-mom-black-heather-ghost.png, still-moving-black-heather-back.png
// scenes/   square backgrounds with an empty center, named like dock.png
// Output:   mockups/composed/<shirt>--<scene>.jpg (full size, for anything)
//           public/products/<slug>/<shade>/<scene>.jpg + lib/photos.json (product pages)
//
// Scenes are lit from the upper right, so the shadow falls to the lower left.
// scenes/studio.png is the plain main-image backdrop (no blending effects).

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fits } from "../lib/products.ts";

const require = createRequire(import.meta.url);
const sharp = require("../node_modules/sharp/dist/index.cjs");

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const shirtsDir = path.join(root, "mockups");
const scenesDir = path.join(root, "scenes");
const outDir = path.join(shirtsDir, "composed");

// Lifestyle scenes: blend the shirt into the photo.
const LOOK = {
  SHIRT_HEIGHT: 0.8, // shirt height as a share of the scene
  WARMTH: 0.12, // 0 = Printful's studio white, 1 = fully take on the scene's color cast
  BRIGHTNESS: 1, // below 1 dims the shirt; lower values made white read as light gray
  // Two shadows: a tight one where the fabric touches the surface, and a broad,
  // soft one nudged away from the light (scenes are lit from the upper right).
  CONTACT_SHADOW: { dx: -0.001, dy: 0.0015, blur: 0.003, opacity: 0.3 }, // as shares of scene size
  SOFT_SHADOW: { dx: -0.003, dy: 0.005, blur: 0.01, opacity: 0.12 },
  FALLOFF: 0.05, // shirt gets this much darker from the upper-right corner to the lower-left
  GRAIN: 6, // film grain strength (0-255 levels), so the shirt isn't cleaner than the photo
  SOFTEN: 0.45, // blur radius in px; Printful renders are crisper than the scenes
  ROTATE: -1.5, // degrees, so it looks set down by hand rather than placed by a computer
};

// Scenes named studio*.png are the main product image: true color, straight,
// no effects, just a faint edge shadow so a white shirt doesn't vanish.
const STUDIO = {
  ...LOOK,
  SHIRT_HEIGHT: 0.84,
  WARMTH: 0,
  CONTACT_SHADOW: { dx: 0, dy: 0.0015, blur: 0.003, opacity: 0.22 },
  SOFT_SHADOW: { dx: 0, dy: 0.004, blur: 0.012, opacity: 0.1 },
  FALLOFF: 0,
  GRAIN: 0,
  SOFTEN: 0,
  ROTATE: 0,
};

// Ghost and back views: same studio backdrop, but no shadow. A ghost shirt is
// shaped like a body, not lying on anything.
const NO_SHADOW = { dx: 0, dy: 0, blur: 0.003, opacity: 0 };
const GHOST = { ...STUDIO, SHIRT_HEIGHT: 0.86, CONTACT_SHADOW: NO_SHADOW, SOFT_SHADOW: NO_SHADOW };

// Height / width of a typical tee mockup, and the most of the frame anything may fill.
const TEE_ASPECT = 1.05;
const MAX_HEIGHT = 0.94;

const pngs = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.png$/i.test(f)) : []);

async function compose(shirtFile, sceneFile, look) {
  const S = look ?? (sceneFile.startsWith("studio") ? STUDIO : LOOK);
  const scene = sharp(path.join(scenesDir, sceneFile));
  const { width: W, height: H } = await scene.metadata();

  // Printful shoots in cool studio light; tint the shirt toward the scene's own
  // light so it sits in the same sun. Sample the scene's empty center for that.
  const { channels } = await sharp(path.join(scenesDir, sceneFile))
    .extract({ left: Math.round(W * 0.3), top: Math.round(H * 0.3), width: Math.round(W * 0.4), height: Math.round(H * 0.4) })
    .stats();
  const mean = channels.slice(0, 3).map((c) => c.mean);
  const peak = Math.max(...mean);
  const tint = mean.map((m) => (1 - S.WARMTH) + S.WARMTH * (m / peak));

  // Trim the transparent padding Printful leaves around the shirt, then size it.
  // SHIRT_HEIGHT is for a tee (about as tall as it is wide). Taller garments,
  // like a hoodie with its hood, get more height so the body isn't narrower,
  // up to MAX_HEIGHT so they still fit the frame.
  const trimmed = await sharp(path.join(shirtsDir, shirtFile)).trim({ threshold: 1 }).png().toBuffer();
  const { width: tw, height: th } = await sharp(trimmed).metadata();
  // Flat-lays only: ghost views are tall by nature (shoulders, neck) and already sized.
  const tall = look ? 1 : Math.max(1, th / tw / TEE_ASPECT);
  const shirt = await sharp(trimmed)
    .resize({ height: Math.round(H * Math.min(MAX_HEIGHT, S.SHIRT_HEIGHT * tall)), fit: "inside" })
    .ensureAlpha()
    .linear([...tint.map((t) => t * S.BRIGHTNESS), 1], [0, 0, 0, 0])
    .png()
    .toBuffer();
  const { width: w, height: h } = await sharp(shirt).metadata();
  const alpha = await sharp(shirt).extractChannel("alpha").toBuffer();
  const raw = (buf, ch) => ({ raw: { width: w, height: h, channels: ch } });

  // Light falls off away from the upper right, same as the scene.
  const gradient = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="1" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="rgb(${Math.round(255 * (1 - S.FALLOFF))},${Math.round(255 * (1 - S.FALLOFF))},${Math.round(255 * (1 - S.FALLOFF))})"/>` +
      `</linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
  );
  // Grain: mid-gray noise, overlaid so it only adds texture.
  const noise = Buffer.alloc(w * h * 3);
  for (let i = 0; i < w * h; i++) noise.fill(128 + Math.round((Math.random() * 2 - 1) * S.GRAIN), i * 3, i * 3 + 3);

  // sharp applies composite() last in a pipeline, so this runs as two passes.
  const shaded = await sharp(shirt)
    .removeAlpha()
    .composite([{ input: gradient, blend: "multiply" }, { input: noise, ...raw(noise, 3), blend: "overlay" }])
    .png()
    .toBuffer();
  const lit = await sharp(shaded)
    .blur(S.SOFTEN >= 0.3 ? S.SOFTEN : false)
    .joinChannel(alpha)
    .png()
    .toBuffer()
    // sharp rotates early in a pipeline, so tilt in its own pass too.
    .then((b) => sharp(b).rotate(S.ROTATE, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer());
  const { width: rw, height: rh } = await sharp(lit).metadata();
  const left = Math.round((W - rw) / 2);
  const top = Math.round((H - rh) / 2);
  const litAlpha = await sharp(lit).extractChannel("alpha").toBuffer();

  async function shadowLayer({ dx, dy, blur, opacity }) {
    const pad = Math.round(W * blur * 3) + 2;
    const layer = await sharp({ create: { width: rw, height: rh, channels: 3, background: "#1a1410" } })
      .joinChannel(litAlpha)
      .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .blur(Math.max(0.3, W * blur))
      .png()
      .toBuffer();
    const faded = await sharp(layer)
      .composite([{ input: Buffer.from([0, 0, 0, Math.round(255 * opacity)]), raw: { width: 1, height: 1, channels: 4 }, tile: true, blend: "dest-in" }])
      .png()
      .toBuffer();
    return clip({ input: faded, left: left - pad + Math.round(W * dx), top: top - pad + Math.round(H * dy), blend: "multiply" });
  }

  // sharp refuses layers that spill past the scene (a near-full-height hoodie's
  // blurred shadow can), so cut each layer to the part inside the frame.
  async function clip(layer) {
    const { width: lw, height: lh } = await sharp(layer.input).metadata();
    const x0 = Math.max(0, -layer.left);
    const y0 = Math.max(0, -layer.top);
    const x1 = Math.min(lw, W - layer.left);
    const y1 = Math.min(lh, H - layer.top);
    if (x0 === 0 && y0 === 0 && x1 === lw && y1 === lh) return layer;
    const input = await sharp(layer.input).extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }).png().toBuffer();
    return { ...layer, input, left: layer.left + x0, top: layer.top + y0 };
  }

  const name = `${path.parse(shirtFile).name}--${path.parse(sceneFile).name}.jpg`;
  await scene
    .composite([
      await shadowLayer(S.SOFT_SHADOW),
      await shadowLayer(S.CONTACT_SHADOW),
      { input: lit, left, top },
    ])
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(path.join(outDir, name));
  return name;
}

// Products and colors from lib/products.ts, so mockup names can be matched to
// what the site sells: <product-slug>[-<fit>]-<color-name>.png. The same color
// name can exist in several fits (Black, Heather Navy), so colors are looked up
// per fit; no fit in the name means athletic. Anything that doesn't match (like
// a color we don't sell) is still composed into mockups/composed/ but left off the site.
const catalog = fs.readFileSync(path.join(root, "lib/products.ts"), "utf8");
const slugs = [...catalog.matchAll(/slug: "([^"]+)"/g)].map((m) => m[1]).sort((a, b) => b.length - a.length);
const toSlug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// "fitted" -> fitted's colors, "relaxed" or "dadbod" -> relaxed's, and so on.
const fitColors = new Map();
for (const fit of Object.values(fits)) {
  const colors = new Map(fit.shades.map((s) => [toSlug(s.name), s.code]));
  for (const alias of new Set([fit.id, toSlug(fit.name)])) fitColors.set(alias, colors);
}

// The view a mockup shows, from its name: flat (no suffix), ghost or back.
const viewOf = (shirtFile) => path.parse(shirtFile).name.match(/-(ghost|back)$/)?.[1] ?? "flat";

function match(shirtFile) {
  const base = path.parse(shirtFile).name.replace(/-(ghost|back)$/, "");
  const slug = slugs.find((s) => base.startsWith(s + "-"));
  if (!slug) return null;
  const rest = base.slice(slug.length + 1);
  const fit = [...fitColors.keys()].find((f) => rest.startsWith(f + "-"));
  const shade = fit ? fitColors.get(fit).get(rest.slice(fit.length + 1)) : fitColors.get("athletic").get(rest);
  return slug && shade ? { slug, shade } : null;
}

const siteDir = path.join(root, "public/products");
const manifestFile = path.join(root, "lib/photos.json");
// Photo order on the product page: ghost (main image), lifestyle scenes, studio flat-lay, back.
const rank = (name) => (name.startsWith("ghost") ? 0 : name.startsWith("studio") ? 2 : name.startsWith("back") ? 3 : 1);
const sceneOrder = (a, b) => rank(a) - rank(b) || a.localeCompare(b);

const shirts = pngs(shirtsDir);
const scenes = pngs(scenesDir);
if (!shirts.length || !scenes.length) {
  console.log(`Need at least one PNG in mockups/ (${shirts.length}) and scenes/ (${scenes.length}).`);
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });
const manifest = {};
const studio = scenes.find((s) => s.startsWith("studio"));
for (const shirt of shirts) {
  const site = match(shirt);
  const view = viewOf(shirt);
  // Flat-lays go on every scene; ghost and back views only on the studio backdrop.
  const jobs = view === "flat"
    ? scenes.map((scene) => ({ scene, name: path.parse(scene).name }))
    : studio ? [{ scene: studio, name: view, look: GHOST }] : [];
  for (const { scene, name, look } of jobs) {
    const made = await compose(shirt, scene, look);
    if (!site) continue;
    // Web copy for the product page, smaller than the 2000px original.
    const dir = path.join(siteDir, site.slug, site.shade);
    fs.mkdirSync(dir, { recursive: true });
    await sharp(path.join(outDir, made)).resize(1400, 1400, { fit: "inside" }).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(dir, `${name}.jpg`));
    ((manifest[site.slug] ??= {})[site.shade] ??= []).push(name);
  }
  console.log(site ? `made ${shirt} -> /products/${site.slug}/${site.shade}/` : `made ${shirt} (not on the site: name it <product>-<color>.png with a color we sell)`);
}
for (const shades of Object.values(manifest)) for (const list of Object.values(shades)) list.sort(sceneOrder);
fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + "\n");
