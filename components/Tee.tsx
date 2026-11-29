import { findShade, isDarkShirt } from "@/lib/products";
import { backDesigns, frontDesigns, type Palette } from "./designs";

// Two ink versions of every design: light ink for dark shirts, dark ink for
// light shirts. These match the two print files each design needs.
function paletteFor(bg: string): Palette {
  return isDarkShirt(bg)
    ? { ink: "#f3efe8", accent: "#c9ab6a", bg, dark: true }
    : { ink: "#222222", accent: "#9a7a35", bg, dark: false };
}

const FRONT_NECK = "M145 30 Q200 80 255 30";
const BACK_NECK = "M145 30 Q200 50 255 30";

type Shape = "athletic" | "fitted" | "dadbod" | "hoodie";

// Athletic: trimmer body. Fitted: narrower shoulders, short sleeves, shaped
// waist. Relaxed (dadbod): wider, boxier, dropped shoulders. Hoodie: long
// sleeves, hood, pouch pocket.
const BODY: Record<Shape, (neck: string) => string> = {
  athletic: (neck) => `${neck} L332 50 Q370 80 394 138 L346 172 L320 150 Q318 290 324 420 Q200 432 76 420 Q82 290 80 150 L54 172 L6 138 Q30 80 68 50 Z`,
  fitted: (neck) => `${neck} L322 48 Q356 74 374 124 L336 148 L314 136 Q306 210 300 272 Q300 350 314 420 Q200 432 86 420 Q100 350 100 272 Q94 210 86 136 L64 148 L26 124 Q44 74 78 48 Z`,
  dadbod: (neck) => `${neck} L340 56 Q380 88 398 152 L350 182 L332 162 Q332 300 336 420 Q200 428 64 420 Q68 300 68 162 L50 182 L2 152 Q20 88 60 56 Z`,
  // Long sleeves down to the cuffs; the hood is drawn separately, behind.
  hoodie: (neck) => `${neck} L298 62 Q350 84 364 168 L386 390 L340 400 L318 206 Q318 300 322 412 Q200 422 78 412 Q82 300 82 206 L60 400 L14 390 L36 168 Q50 84 102 62 Z`,
};
const SEAMS: Record<Shape, string> = {
  athletic: "M80 150 Q78 120 70 96 M320 150 Q322 120 330 96",
  fitted: "M86 136 Q84 112 80 92 M314 136 Q316 112 320 92",
  dadbod: "M68 162 Q66 128 60 100 M332 162 Q334 128 340 100",
  // Cuffs, waistband and the front pouch pocket.
  hoodie: "M18 372 L62 380 M384 372 L340 380 M80 392 Q200 402 320 392 M126 300 L274 300 L292 376 L108 376 Z",
};

// Hoodie hood (behind the body), its opening, and the drawstrings.
const HOOD_BACK = "M128 70 Q118 4 200 2 Q282 4 272 70 Z";
const HOOD_FRONT = "M145 30 Q200 120 255 30";
const STRINGS = "M184 74 L180 150 M216 74 L220 150";

type Props = {
  slug: string;
  /** Shade code, e.g. "HNV" (athletic), "WNV" (fitted) or "CIV" (relaxed) */
  shade: string;
  side?: "front" | "back";
  variant?: string;
  className?: string;
  label?: string;
};

// A mug, handle on the right, for products with no photos yet.
function Mug({ slug, hex, className, label }: { slug: string; hex: string; className?: string; label: string }) {
  const pal = paletteFor(hex);
  const design = frontDesigns[slug];
  const outline = "rgba(0,0,0,.14)";
  return (
    <svg viewBox="0 0 400 440" className={className ? `tee-art ${className}` : "tee-art"} role="img" aria-label={label}>
      <defs>
        <linearGradient id="mug-shine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity={0.1} />
          <stop offset="0.3" stopColor="#fff" stopOpacity={0.35} />
          <stop offset="0.55" stopColor="#fff" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.12} />
        </linearGradient>
      </defs>
      <path d="M292 160 C372 156 380 300 292 318" fill="none" stroke={pal.bg} strokeWidth={30} strokeLinecap="round" />
      <path d="M292 160 C372 156 380 300 292 318" fill="none" stroke={outline} strokeWidth={32} strokeLinecap="round" opacity={0.25} />
      <path d="M70 110 L300 110 L300 370 Q300 392 278 392 L92 392 Q70 392 70 370 Z" fill={pal.bg} stroke={outline} strokeWidth={2} />
      <path d="M70 110 L300 110 L300 370 Q300 392 278 392 L92 392 Q70 392 70 370 Z" fill="url(#mug-shine)" />
      <ellipse cx={185} cy={110} rx={115} ry={14} fill={pal.bg} stroke={outline} strokeWidth={2} />
      <ellipse cx={185} cy={112} rx={104} ry={9} fill="#000" opacity={0.12} />
      {design && (
        <svg x={105} y={150} width={160} height={203} viewBox="0 0 300 380">
          {design(pal)}
        </svg>
      )}
    </svg>
  );
}

export function Tee({ slug, shade, side = "front", variant, className, label }: Props) {
  const found = findShade(shade);
  const hex = found?.shade.hex ?? "#cccccc";
  const fitId = found?.fit.id ?? "athletic";
  if (fitId === "mug") return <Mug slug={slug} hex={hex} className={className} label={label ?? `${slug} mug`} />;
  // Kids tees are drawn like the athletic tee.
  const shape: Shape = fitId === "kids" ? "athletic" : fitId;
  const hoodie = shape === "hoodie";
  const boxy = shape === "dadbod" || hoodie;
  const pal = paletteFor(hex);
  const design = (side === "back" ? backDesigns : frontDesigns)[slug];
  const neck = side === "back" ? BACK_NECK : FRONT_NECK;
  const path = BODY[shape](neck);
  const gid = `shade-${shade}`;
  const outline = pal.dark ? "rgba(0,0,0,.35)" : "rgba(0,0,0,.12)";
  const seams = SEAMS[shape];

  return (
    <svg viewBox="0 0 400 440" className={className ? `tee-art ${className}` : "tee-art"} role="img" aria-label={label ?? `${slug} shirt, ${side}`}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.1} />
          <stop offset="0.5" stopColor="#fff" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.14} />
        </linearGradient>
      </defs>
      {hoodie && <path d={HOOD_BACK} fill={pal.bg} stroke={outline} strokeWidth={2} strokeLinejoin="round" />}
      {hoodie && <path d={HOOD_BACK} fill="#000" opacity={0.12} />}
      <path d={path} fill={pal.bg} stroke={outline} strokeWidth={2} strokeLinejoin="round" />
      <path d={path} fill={`url(#${gid})`} />
      {hoodie && side === "front" ? (
        <>
          <path d={`${HOOD_FRONT} Z`} fill="#000" opacity={0.18} />
          <path d={HOOD_FRONT} fill="none" stroke={outline} strokeWidth={6} strokeLinecap="round" />
          <path d={STRINGS} fill="none" stroke={pal.dark ? "rgba(255,255,255,.55)" : "rgba(0,0,0,.35)"} strokeWidth={3} strokeLinecap="round" />
        </>
      ) : (
        <path d={neck} fill="none" stroke={outline} strokeWidth={boxy ? 12 : 9} strokeLinecap="round" />
      )}
      <path d={hoodie && side === "back" ? seams.replace(/ M126.*$/, "") : seams} fill="none" stroke={outline} strokeWidth={1.5} opacity={0.6} />
      {design && (
        // Hoodies print smaller and lower: the hood and pocket take up room.
        <svg {...(hoodie
          ? side === "back" ? { x: 120, y: 80, width: 160, height: 203 } : { x: 128, y: 104, width: 144, height: 182 }
          : side === "back" ? { x: 115, y: 68, width: 170, height: 215 } : { x: 110, y: 92, width: 180, height: 228 })} viewBox="0 0 300 380">
          {design(pal, variant)}
        </svg>
      )}
    </svg>
  );
}
