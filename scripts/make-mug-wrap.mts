// Builds the daily dad joke mug's print file: a full wrap at Printful's 11 oz
// print area (2700 x 1050 px, 9 x 3.5 in at 300 DPI). The 15 oz mug uses the
// same file, centered (see fits.mug.print in lib/products.ts).
//
//   npm run mug:wrap
//
// Left of center: the WobbleStrong logo. Right of center: the QR code that
// opens today's joke (JOKE_URL in lib/site.ts). With the handle on the right,
// a right-handed drinker sees the logo; the joke side faces them on the left.
// Re-run this whenever JOKE_URL changes, then deploy and re-run the sync.

import { createRequire } from "node:module";
import QRCode from "qrcode";
import { JOKE_URL } from "../lib/site.ts";

const require = createRequire(import.meta.url);
const sharp = require("../node_modules/sharp/dist/index.cjs");

const W = 2700;
const H = 1050;
const INK = "#2B2B2B";
const GOLD = "#B8934B";
const OUT = "public/print/daily-dad-joke-mug.png";

// QR code: black modules on transparent, medium error correction (survives a
// scuff), no quiet zone (the white mug is the quiet zone).
const QR = 600;
const qrSvg = await QRCode.toString(JOKE_URL, { type: "svg", errorCorrectionLevel: "M", margin: 0, color: { dark: INK, light: "#0000" } });
const qr = await sharp(Buffer.from(qrSvg)).resize(QR, QR, { kernel: "nearest" }).png().toBuffer();

// Logo, dark-ink version (gold crown).
const LOGO_W = 880;
const logo = await sharp("public/print/wobble-strong-dark-ink.png").resize({ width: LOGO_W }).png().toBuffer();
const logoH = (await sharp(logo).metadata()).height as number;

const left = W * 0.25;
const right = W * 0.75;
const qrTop = 205;
const LOGO_TOP = 95;
const text = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <style>
    .head { font-family: Futura; font-weight: bold; font-size: 92px; letter-spacing: 3px; fill: ${INK}; }
    .sub { font-family: Futura; font-weight: 500; font-size: 58px; fill: ${INK}; }
    .gold { fill: ${GOLD}; }
  </style>
  <text x="${right}" y="${qrTop - 50}" text-anchor="middle" class="head">TODAY'S <tspan class="gold">DAD JOKE</tspan></text>
  <text x="${right}" y="${qrTop + QR + 105}" text-anchor="middle" class="sub">Scan me. New one every day.</text>
  <text x="${left}" y="${LOGO_TOP + logoH + 95}" text-anchor="middle" class="sub">Dad jokes, served daily.</text>
</svg>`;

await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([
    { input: logo, left: Math.round(left - LOGO_W / 2), top: LOGO_TOP },
    { input: qr, left: Math.round(right - QR / 2), top: qrTop },
    { input: Buffer.from(text), left: 0, top: 0 },
  ])
  .withMetadata({ density: 300 })
  .png({ compressionLevel: 9 })
  .toFile(OUT);

console.log(`Wrote ${OUT} (QR code opens ${JOKE_URL})`);
if (JOKE_URL.includes("vercel.app")) console.log("Note: JOKE_URL is still the vercel.app address. Switch it to your own domain before the mug goes on sale.");
