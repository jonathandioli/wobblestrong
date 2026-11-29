import type { ReactNode } from "react";
import { CrownAt } from "./Crown";

// Print artwork for each shirt, drawn in a 300 x 380 box (the chest print
// area). These are mockups for the site; the print-ready files for the vendor
// should come from the real design files at full resolution.

export type Palette = { ink: string; accent: string; bg: string; dark: boolean };
type DesignFn = (p: Palette, variant?: string) => ReactNode;

const sans = { fontFamily: "var(--font-sans)", fontWeight: 800 } as const;
const script = { fontFamily: "var(--font-script)" } as const;
const serif = { fontFamily: "var(--font-serif)" } as const;
const serifItalic = { fontFamily: "var(--font-serif)", fontStyle: "italic" } as const;

function T({
  y,
  size,
  fill,
  style,
  x = 150,
  anchor = "middle",
  spacing,
  opacity,
  children,
}: {
  y: number;
  size: number;
  fill: string;
  style: React.CSSProperties;
  x?: number;
  anchor?: "start" | "middle" | "end";
  spacing?: number;
  opacity?: number;
  children: ReactNode;
}) {
  return (
    <text
      x={x}
      y={y}
      fill={fill}
      textAnchor={anchor}
      opacity={opacity}
      style={{ ...style, fontSize: size, letterSpacing: spacing }}
    >
      {children}
    </text>
  );
}

export const frontDesigns: Record<string, DesignFn> = {
  // Real artwork (the logo vector). Print versions are in public/print/.
  "wobble-strong": ({ dark }) => (
    <image href={dark ? "/designs/wobble-strong-light-ink.svg" : "/designs/wobble-strong-dark-ink.svg"} x={0} y={60} width={300} height={236} />
  ),

  // Daily dad joke mug: the logo side (photos show both sides).
  "daily-dad-joke-mug": ({ dark }) => (
    <>
      <image href={dark ? "/designs/wobble-strong-light-ink.svg" : "/designs/wobble-strong-dark-ink.svg"} x={0} y={40} width={300} height={236} />
      <T y={330} size={30} fill={dark ? "#f3efe8" : "#222222"} style={sans} spacing={1}>DAD JOKE DAILY</T>
    </>
  ),

  // Hidden test product (real artwork).
  "big-nick-energy": ({ dark }) => (
    <image href={dark ? "/designs/big-nick-energy-santa-light-ink.svg" : "/designs/big-nick-energy-santa-dark-ink.svg"} x={0} y={0} width={300} height={380} />
  ),

  "own-your-wobble": ({ ink, accent }) => (
    <>
      <CrownAt x={112} y={40} size={76} color={accent} />
      <T y={170} size={52} fill={ink} style={sans} spacing={2}>OWN YOUR</T>
      <T y={268} size={104} fill={accent} style={script}>wobble.</T>
    </>
  ),

  // Real artwork (from the vector). Print versions are in public/print/.
  "proudly-off-balance": ({ dark }) => (
    <image
      href={dark ? "/designs/proudly-off-balance-light-ink.svg" : "/designs/proudly-off-balance-dark-ink.svg"}
      x={10}
      y={50}
      width={280}
      height={280}
    />
  ),

  "left-right-repeat": ({ ink, accent }) => (
    <>
      <T y={130} size={74} fill={ink} style={sans} x={14} anchor="start">LEFT.</T>
      <T y={215} size={74} fill={ink} style={sans} x={290} anchor="end">RIGHT.</T>
      <T y={300} size={58} fill={accent} style={sans}>REPEAT.</T>
    </>
  ),

  "wicked-wobbly": ({ ink, accent }) => (
    <>
      <T y={180} size={110} fill={ink} style={script}>Wicked</T>
      <T y={262} size={58} fill={accent} style={sans} spacing={6}>WOBBLY</T>
    </>
  ),

  "still-moving": ({ ink, accent }) => (
    <>
      <T y={165} size={104} fill={ink} style={script}>Still</T>
      <T y={258} size={94} fill={ink} style={script}>moving.</T>
      <path d="M70 282 C 130 270, 180 270, 236 278" fill="none" stroke={accent} strokeWidth={5} strokeLinecap="round" />
    </>
  ),

  "not-drunk": ({ ink, accent }) => (
    <>
      <T y={130} size={82} fill={ink} style={sans}>NOT</T>
      <T y={215} size={82} fill={ink} style={sans}>DRUNK.</T>
      <T y={285} size={44} fill={accent} style={serifItalic}>Brain damage.</T>
    </>
  ),

  // The real artwork (photographed duct tape), same file as the print. Dark shirts only.
  "duct-tape-mom": () => (
    <image href="/designs/duct-tape-mom.webp" x={10} y={59} width={280} height={262} preserveAspectRatio="xMidYMid meet" />
  ),

  "eat-an-elephant": ({ ink, accent }) => (
    <>
      <T y={100} size={22} fill={ink} style={{ ...sans, fontWeight: 700 }} spacing={3}>THE BEST WAY TO</T>
      <T y={168} size={64} fill={ink} style={serifItalic}>eat an</T>
      <T y={232} size={64} fill={ink} style={serifItalic}>elephant</T>
      <line x1="70" y1="262" x2="230" y2="262" stroke={accent} strokeWidth={3} />
      <T y={300} size={22} fill={accent} style={sans} spacing={1.5}>ONE BITE AT A TIME.</T>
    </>
  ),

  "hi-hungry": ({ ink, accent }) => (
    <>
      <T y={140} size={74} fill={ink} style={script}>Hi hungry,</T>
      <T y={200} size={32} fill={ink} style={sans} spacing={8}>I&apos;M</T>
      <T y={300} size={98} fill={accent} style={sans}>DAD.</T>
    </>
  ),

  "sit-down-comedian": ({ ink, accent }) => (
    <>
      <T y={170} size={50} fill={ink} style={sans} spacing={1}>SIT-DOWN</T>
      <T y={258} size={90} fill={accent} style={script}>comedian</T>
    </>
  ),

  "same-joke": ({ ink, accent }) => (
    <>
      <T y={110} size={58} fill={ink} style={serifItalic}>Same joke.</T>
      <T y={175} size={58} fill={ink} style={serifItalic} opacity={0.55}>Same joke.</T>
      <T y={240} size={58} fill={ink} style={serifItalic} opacity={0.25}>Same joke.</T>
      <T y={305} size={34} fill={accent} style={sans} spacing={3}>EVERY TIME.</T>
    </>
  ),

  "wicked-punny": ({ ink, accent }) => (
    <>
      <T y={180} size={110} fill={ink} style={script}>Wicked</T>
      <T y={262} size={62} fill={accent} style={sans} spacing={8}>PUNNY</T>
    </>
  ),

  "a-parent": ({ ink, accent }) => (
    <>
      <T y={140} size={66} fill={ink} style={serif} x={14} anchor="start">a·par·ent</T>
      <T y={186} size={30} fill={accent} style={serifItalic} x={16} anchor="start">(adj.)</T>
      <line x1="16" y1="208" x2="284" y2="208" stroke={ink} strokeWidth={2} opacity={0.5} />
      <T y={248} size={24} fill={ink} style={{ ...sans, fontWeight: 500 }} x={16} anchor="start">The moment a joke</T>
      <T y={280} size={24} fill={ink} style={{ ...sans, fontWeight: 500 }} x={16} anchor="start">becomes a dad joke.</T>
    </>
  ),

  "zero-days": ({ ink, accent, bg }) => (
    <>
      <rect x="14" y="40" width="272" height="300" rx="12" fill="none" stroke={ink} strokeWidth={6} />
      <rect x="95" y="70" width="110" height="130" rx="8" fill={accent} />
      <T y={180} size={120} fill={bg} style={sans}>0</T>
      <T y={256} size={32} fill={ink} style={sans} spacing={2}>DAYS SINCE</T>
      <T y={300} size={30} fill={ink} style={sans} spacing={1}>LAST DAD JOKE</T>
    </>
  ),

  "tell-my-wife": ({ ink, accent }, variant = "Wife") => (
    <>
      <T y={120} size={42} fill={ink} style={sans} spacing={5}>TELL MY</T>
      <T y={232} size={128} fill={accent} style={script}>{variant.toLowerCase()}</T>
      <T y={305} size={42} fill={ink} style={sans} spacing={5}>I&apos;M FUNNY</T>
    </>
  ),

  "worlds-okayest": ({ ink, accent }) => (
    <>
      <T y={100} size={30} fill={ink} style={sans} spacing={8}>WORLD&apos;S</T>
      <T y={196} size={92} fill={accent} style={script}>Okayest</T>
      <T y={265} size={40} fill={ink} style={sans} spacing={4}>DAD JOKES</T>
      <T y={320} size={30} fill={accent} style={{ fontFamily: "system-ui" }} spacing={6}>★★☆</T>
    </>
  ),
};

export const backDesigns: Record<string, DesignFn> = {
  "still-moving": ({ ink, accent }) => (
    <>
      <T y={90} size={80} fill={ink} style={serifItalic}>Slowly.</T>
      <CrownAt x={122} y={118} size={56} color={accent} />
    </>
  ),
};
