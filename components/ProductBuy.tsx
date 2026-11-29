"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { photosFor } from "@/lib/photos";
import { DEFAULT_FIT, fits, fitsFor, findShade, formatPrice, isDarkShirt, mainFit, priceFor, shadesFor, styles, upchargeFor, type Fit, type Product, type Style } from "@/lib/products";
import { CLAIM_DAYS } from "@/lib/site";
import { donationFor, formatMoney, SWAP_HANDLING, SWAP_KEEP_DONATION, SWAP_WINDOW_DAYS } from "@/lib/donation";
import { CrownMark } from "./Crown";
import { useCart } from "./CartProvider";
import { Tee } from "./Tee";

/** How a product photo is described to screen readers: "front", "back", "dock photo". */
function photoLabel(scene: string) {
  if (scene.startsWith("studio")) return "front";
  if (scene === "ghost") return "front, as worn";
  if (scene === "back") return "back";
  if (scene === "handle-on-left") return "logo side";
  if (scene === "handle-on-right") return "QR code side";
  if (scene.startsWith("lifestyle")) return "in use";
  return `${scene} photo`;
}

/** Distance between two hex colors, to keep a similar color when switching blanks. */
function colorDistance(a: string, b: string) {
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [rgb(a), rgb(b)];
  return x.reduce((sum, v, i) => sum + (v - y[i]) ** 2, 0);
}

function firstShade(product: Product, fit: Fit) {
  const list = shadesFor(product, fit);
  return (fit === mainFit(product) && list.find((s) => s.code === product.shade)) || list[0];
}

export function ProductBuy({ product }: { product: Product }) {
  const { add } = useCart();
  const startFit = mainFit(product);
  const [fit, setFit] = useState<Fit>(startFit);
  const [shade, setShade] = useState(firstShade(product, startFit).code);
  const [size, setSize] = useState<string>(fits[startFit].sizes.includes("L") ? "L" : fits[startFit].sizes[0]);
  const [variant, setVariant] = useState<string | undefined>(product.variants?.options[0]);
  const [side, setSide] = useState<"front" | "back">("front");
  // Which photo is showing; -1 shows the drawn shirt. Back to the main photo on each color change.
  const [photoIdx, setPhotoIdx] = useState(0);
  useEffect(() => setPhotoIdx(0), [shade]);

  const fitInfo = fits[fit];
  const shades = shadesFor(product, fit);
  const current = findShade(shade)!.shade;
  const stageBg = isDarkShirt(current.hex) ? "var(--paper-2)" : "var(--paper-3)";
  // Photos only for the exact color picked; otherwise the drawn shirt.
  const photos = photosFor(product.slug, shade);
  const photo = photoIdx >= 0 ? photos[photoIdx] : undefined;
  // Drawn views still needed: both sides with no photos, or just the back when no back photo exists.
  const drawnSides = !product.hasBack
    ? []
    : !photos.length
      ? (["front", "back"] as const)
      : photos.some((p) => p.scene === "back") ? [] : (["back"] as const);
  const price = priceFor(product, fit, size);
  const donation = donationFor(product, fit, size);

  function chooseFit(next: Fit) {
    if (next === fit) return;
    // Keep the closest color (black stays black, light stays light).
    const nextShades = shadesFor(product, next);
    const closest = nextShades.reduce((best, s) => (colorDistance(s.hex, current.hex) < colorDistance(best.hex, current.hex) ? s : best));
    setShade(closest.code);
    if (!fits[next].sizes.includes(size)) setSize(fits[next].sizes.includes("L") ? "L" : fits[next].sizes[0]);
    setFit(next);
  }

  // Style first (tee or hoodie), then the fit for tees.
  const style = fitInfo.style;
  const available = fitsFor(product);
  const teeFits = available.filter((f) => fits[f].style === "tee");
  const styleFit = (s: Style) => (s === "tee" ? DEFAULT_FIT : available.find((f) => fits[f].style === s)!);
  const productStyles = styles.filter((s) => available.some((f) => fits[f].style === s.id));
  function chooseStyle(next: Style) {
    if (next !== style) chooseFit(styleFit(next));
  }

  return (
    <div className="pdp">
      <div className="pdp-gallery">
        <div className="pdp-stage" style={{ background: stageBg }}>
          {photo ? (
            <Image
              src={photo.src}
              alt={`${product.name}, ${fitInfo.name}, ${current.name}, ${photoLabel(photo.scene)}`}
              fill
              sizes="(max-width: 860px) 100vw, 55vw"
              className="pdp-photo"
              priority={photoIdx === 0}
            />
          ) : (
            <Tee slug={product.slug} shade={shade} side={side} variant={variant} className="pdp-tee" label={`${product.name}, ${fitInfo.name}, ${current.name}, ${side}`} />
          )}
          {product.hasBack && !photos.length && (
            <div className="side-toggle" role="group" aria-label="Shirt side">
              {(["front", "back"] as const).map((s) => (
                <button key={s} aria-pressed={side === s} onClick={() => setSide(s)}>
                  {s === "front" ? "Front" : "Back"}
                </button>
              ))}
            </div>
          )}
        </div>
        {(photos.length > 0 || product.hasBack) && (
          <div className="pdp-sides">
            {photos.map((p, i) => (
              <button key={p.src} className="pdp-side pdp-thumb" aria-pressed={photoIdx === i} onClick={() => setPhotoIdx(i)} aria-label={`Show ${photoLabel(p.scene)}`}>
                <Image src={p.src} alt="" width={84} height={84} sizes="84px" />
              </button>
            ))}
            {drawnSides.map((s) => (
              <button
                key={s}
                className="pdp-side"
                aria-pressed={!photo && side === s}
                onClick={() => { setPhotoIdx(-1); setSide(s); }}
                aria-label={`Show ${s} design`}
              >
                <Tee slug={product.slug} shade={shade} side={s} variant={variant} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <h1>{product.name}</h1>
        <p className="pdp-blurb">{product.blurb}</p>
        <div className="pdp-price">{formatPrice(price)}</div>

        {productStyles.length > 1 && (
        <div className="opt">
          <div className="opt-label">Style</div>
          <div className="chips">
            {productStyles.map((s) => {
              const sf = styleFit(s.id);
              const extra = priceFor(product, sf, fits[sf].sizes[0]) - priceFor(product, DEFAULT_FIT, "M");
              return (
                <button key={s.id} className="chip" aria-pressed={style === s.id} onClick={() => chooseStyle(s.id)}>
                  {s.name}
                  {extra !== 0 && <small className="chip-extra">{extra > 0 ? `+${formatPrice(extra)}` : `−${formatPrice(-extra)}`}</small>}
                </button>
              );
            })}
          </div>
        </div>
        )}

        {style === "tee" && teeFits.length > 1 && (
        <div className="opt">
          <div className="opt-label">Fit</div>
          <div className="fit-cards">
            {teeFits.map((f) => {
              const extra = priceFor(product, f, "M") - priceFor(product, DEFAULT_FIT, "M");
              return (
              <button key={f} className="fit-card" aria-pressed={fit === f} onClick={() => chooseFit(f)}>
                <span className="fit-name">
                  {fits[f].name}
                  {extra > 0.004 && <span className="fit-extra">+{formatPrice(extra)}</span>}
                </span>
                <span className="fit-short">{fits[f].short}</span>
                <span className="fit-blank">{fits[f].blank}</span>
              </button>
              );
            })}
          </div>
        </div>
        )}

        <div className="opt">
          <div className="opt-label">Color <span>{current.name}</span></div>
          <div className="swatches">
            {shades.map((s) => (
              <button
                key={s.code}
                className="swatch"
                style={{ background: s.hex }}
                aria-pressed={shade === s.code}
                aria-label={s.name}
                title={s.name}
                onClick={() => setShade(s.code)}
              />
            ))}
          </div>
        </div>

        {product.variants && (
          <div className="opt">
            <div className="opt-label">{product.variants.label}</div>
            <div className="chips">
              {product.variants.options.map((o) => (
                <button key={o} className="chip" aria-pressed={variant === o} onClick={() => setVariant(o)}>{o}</button>
              ))}
            </div>
          </div>
        )}

        <div className="opt">
          <div className="opt-label">Size <span>{fitInfo.sizeNote}</span></div>
          <div className="chips">
            {fitInfo.sizes.map((s) => (
              <button
                key={s}
                className="chip"
                aria-pressed={size === s}
                onClick={() => setSize(s)}
                aria-label={fitInfo.sizeHints?.[s] ? `${s}, ${style === "kids" ? "ages " : ""}${fitInfo.sizeHints[s]}` : undefined}
              >
                {s}
                {fitInfo.sizeHints?.[s] ? (
                  <small className="chip-extra">{fitInfo.sizeHints[s]}</small>
                ) : upchargeFor(fit, s) ? (
                  <small className="chip-extra">+${upchargeFor(fit, s)}</small>
                ) : null}
              </button>
            ))}
          </div>
        </div>

        <div className="pdp-buy">
          <button className="btn btn-dark" onClick={() => add({ slug: product.slug, shade, size, variant, qty: 1 })}>
            Add to bag · {formatPrice(price)}
          </button>
        </div>
        <div className="give-note">
          <CrownMark size={28} color="var(--gold-2)" />
          {product.atCost ? (
            <span>
              Owner test order, sold at Printful&apos;s cost.
              <span className="give-how">No markup, so no donation on this one. Shipping is charged as usual.</span>
            </span>
          ) : (
          <span>
            This {style === "mug" ? "mug" : style === "hoodie" ? "hoodie" : "shirt"} sends <strong className="give-amount">{formatMoney(donation)}</strong> to rare disease research.
            <span className="give-how">That&apos;s 25% of its profit, after the shirt, printing and card fees.</span>
          </span>
          )}
        </div>

        <div className="story-box">
          <h2 className="story-head">The story behind it</h2>
          <p>{product.story}</p>
          {product.chapter && <div className="chapter">From Still Moving, chapter “{product.chapter}”</div>}
        </div>

        <div className="details">
          <details open>
            <summary>{fitInfo.name}: {fitInfo.blank}</summary>
            <ul>
              {fitInfo.specs.map((t) => (
                <li key={t}>{t}</li>
              ))}
              {fitInfo.sizes.includes("2XL") && <li>Up to XL is the same price. 2XL and up cost a bit more to make</li>}
            </ul>
          </details>
          <details>
            <summary>Shipping &amp; returns</summary>
            <ul>
              <li>Printed to order, usually ships in 3–7 business days</li>
              <li>Misprint or damaged? Send us a photo within {CLAIM_DAYS} days and we&apos;ll replace it free</li>
              {style !== "mug" && <li>Wrong size? <Link href="/exchange">Swap it</Link> within {SWAP_WINDOW_DAYS} days, for {formatMoney(SWAP_KEEP_DONATION)}, or {formatMoney(SWAP_HANDLING)} if the donation covers it</li>}
              <li><Link href="/shipping">Full shipping &amp; returns policy</Link></li>
            </ul>
          </details>
        </div>
      </div>
    </div>
  );
}
