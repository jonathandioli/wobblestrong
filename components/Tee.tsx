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

type Shape = "athletic" | "fitted" | "dadbod";

// Athletic: trimmer body. Fitted: narrower shoulders, short sleeves, shaped
// waist. Relaxed (dadbod): wider, boxier, dropped shoulders.
const BODY: Record<Shape, (neck: string) => string> = {
  athletic: (neck) => `${neck} L332 50 Q370 80 394 138 L346 172 L320 150 Q318 290 324 420 Q200 432 76 420 Q82 290 80 150 L54 172 L6 138 Q30 80 68 50 Z`,
  fitted: (neck) => `${neck} L322 48 Q356 74 374 124 L336 148 L314 136 Q306 210 300 272 Q300 350 314 420 Q200 432 86 420 Q100 350 100 272 Q94 210 86 136 L64 148 L26 124 Q44 74 78 48 Z`,
  dadbod: (neck) => `${neck} L340 56 Q380 88 398 152 L350 182 L332 162 Q332 300 336 420 Q200 428 64 420 Q68 300 68 162 L50 182 L2 152 Q20 88 60 56 Z`,
};
const SEAMS: Record<Shape, string> = {
  athletic: "M80 150 Q78 120 70 96 M320 150 Q322 120 330 96",
  fitted: "M86 136 Q84 112 80 92 M314 136 Q316 112 320 92",
  dadbod: "M68 162 Q66 128 60 100 M332 162 Q334 128 340 100",
};

type Props = {
  slug: string;
  /** Shade code, e.g. "HNV" (athletic), "WNV" (fitted) or "CIV" (relaxed) */
  shade: string;
  side?: "front" | "back";
  variant?: string;
  className?: string;
  label?: string;
};

export function Tee({ slug, shade, side = "front", variant, className, label }: Props) {
  const found = findShade(shade);
  const hex = found?.shade.hex ?? "#cccccc";
  const shape: Shape = found?.fit.id ?? "athletic";
  const boxy = shape === "dadbod";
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
      <path d={path} fill={pal.bg} stroke={outline} strokeWidth={2} strokeLinejoin="round" />
      <path d={path} fill={`url(#${gid})`} />
      <path d={neck} fill="none" stroke={outline} strokeWidth={boxy ? 12 : 9} strokeLinecap="round" />
      <path d={seams} fill="none" stroke={outline} strokeWidth={1.5} opacity={0.6} />
      {design && (
        <svg x={side === "back" ? 115 : 110} y={side === "back" ? 68 : 92} width={side === "back" ? 170 : 180} height={side === "back" ? 215 : 228} viewBox="0 0 300 380">
          {design(pal, variant)}
        </svg>
      )}
    </svg>
  );
}
