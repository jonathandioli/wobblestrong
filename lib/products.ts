// The whole catalog lives here. Prices are placeholders until launch.

export type CollectionId = "wobblestrong" | "still-moving" | "dad-jokes";

export type Collection = {
  id: CollectionId;
  name: string;
  tagline: string;
};

export const collections: Collection[] = [
  { id: "wobblestrong", name: "WobbleStrong", tagline: "The brand. For anyone who has ever stumbled." },
  { id: "still-moving", name: "Still Moving", tagline: "Straight out of the book." },
  { id: "dad-jokes", name: "Dad Jokes", tagline: "Same joke. Every time." },
];

// ---------------------------------------------------------------------------
// Fits = blanks. Every design comes in a light-ink and a dark-ink version, so
// it works on any shirt color; the site picks the version by how dark the
// shirt is. Names, hex values, sizes and costs come from Printful's catalog.
// ---------------------------------------------------------------------------

export type Fit = "athletic" | "fitted" | "dadbod" | "hoodie" | "kids" | "mug";

/** What kind of garment a blank is. The product page picks a style first, then a fit (tees only). */
export type Style = "tee" | "hoodie" | "kids" | "mug";
export const styles: { id: Style; name: string }[] = [
  { id: "tee", name: "T-shirt" },
  { id: "hoodie", name: "Hoodie" },
  { id: "kids", name: "Kids tee" },
  { id: "mug", name: "Mug" },
];

export type Shade = {
  /** 3-letter code used in SKUs. Unique across all fits. Never change once sold. */
  code: string;
  name: string;
  /** Exact Printful color name */
  printful: string;
  hex: string;
};

export type FitInfo = {
  id: Fit;
  style: Style;
  code: string;
  name: string;
  blank: string;
  catalogProductId: number;
  /** Added to the product's base price (covers the pricier blank; negative for kids). */
  premium: number;
  /** Where the art sits, if not the default (see scripts/placement.mts). */
  print?: { topInches?: number; widthShare?: number; middle?: boolean };
  /** Printful's name for the print placement (shirts: "front"). */
  placement?: string;
  /** Printful's size names, when ours differ (SKUs can't have spaces). */
  printfulSizes?: Record<string, string>;
  /** Extra we charge per size, if not the shirt sizeUpcharge. */
  upcharge?: Record<string, number>;
  /** Extra Printful charges per size, if not the shirt sizeUpcharge. */
  extraCost?: Record<string, number>;
  /** Shown next to "Size" on the product page. */
  sizeNote: string;
  /** Small line under each size button, e.g. kids' ages. */
  sizeHints?: Record<string, string>;
  /** What Printful charges us for the shirt with a front print, XS–XL (2XL+ adds sizeUpcharge). */
  baseCost: number;
  sizes: readonly string[];
  short: string;
  specs: string[];
  shades: Shade[];
};

export const fits: Record<Fit, FitInfo> = {
  athletic: {
    id: "athletic",
    style: "tee",
    code: "A",
    name: "Athletic",
    blank: "Bella+Canvas 3001",
    catalogProductId: 71,
    premium: 0,
    baseCost: 11.92,
    sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL"],
    sizeNote: "Modern unisex fit",
    short: "Soft heather blend, modern cut",
    specs: [
      "Bella+Canvas 3001 in heather colors: soft, lightweight cotton-poly blend (4.2 oz)",
      "Modern unisex fit with a little stretch",
      "Pre-shrunk, side-seamed, holds its shape wash after wash",
    ],
    // Order matters: switching fits keeps the same position (black to black, etc.)
    shades: [
      { code: "BKH", name: "Black Heather", printful: "Black Heather", hex: "#1f1f20" },
      { code: "DGH", name: "Dark Grey Heather", printful: "Dark Grey Heather", hex: "#3e3c3d" },
      { code: "HNV", name: "Heather Navy", printful: "Heather Navy", hex: "#303643" },
      { code: "HFR", name: "Heather Forest", printful: "Heather Forest", hex: "#425040" },
      { code: "HDT", name: "Heather Deep Teal", printful: "Heather Deep Teal", hex: "#447085" },
      { code: "HMV", name: "Heather Mauve", printful: "Heather Mauve", hex: "#b2736f" },
      { code: "HDS", name: "Heather Dust", printful: "Heather Dust", hex: "#e5d9c9" },
      { code: "ATH", name: "Athletic Heather", printful: "Athletic Heather", hex: "#cececc" },
    ],
  },
  fitted: {
    id: "fitted",
    style: "tee",
    code: "F",
    name: "Fitted",
    blank: "Bella+Canvas 6400",
    catalogProductId: 360,
    premium: 2,
    baseCost: 13.96,
    sizes: ["S", "M", "L", "XL", "2XL", "3XL"],
    sizeNote: "Women's sizing, runs small",
    short: "Women's cut, shaped through the body",
    specs: [
      "Bella+Canvas 6400: soft, lightweight cotton (heather colors are a cotton-poly blend)",
      "Women's cut: shaped through the body, a little longer, easy in the sleeve",
      "Runs smaller than unisex, so size up for a looser fit",
    ],
    // Lined up with the athletic palette, so switching fits keeps a close color.
    shades: [
      { code: "WBK", name: "Black", printful: "Black", hex: "#171717" },
      { code: "WDG", name: "Dark Grey Heather", printful: "Dark Grey Heather", hex: "#323232" },
      { code: "WNV", name: "Heather Navy", printful: "Heather Navy", hex: "#545361" },
      { code: "WFG", name: "Forest Green", printful: "Forest Green", hex: "#243f2f" },
      { code: "WDT", name: "Heather Deep Teal", printful: "Heather Deep Teal", hex: "#4a7486" },
      { code: "WMV", name: "Heather Mauve", printful: "Heather Mauve", hex: "#b97b7e" },
      { code: "WST", name: "Heather Stone", printful: "Heather Stone", hex: "#c6b7a7" },
      { code: "WAH", name: "Athletic Heather", printful: "Athletic Heather", hex: "#b7b7b7" },
    ],
  },
  dadbod: {
    id: "dadbod",
    style: "tee",
    code: "D",
    name: "Relaxed",
    blank: "Comfort Colors 1717",
    catalogProductId: 586,
    premium: 4,
    baseCost: 15.6,
    sizes: ["S", "M", "L", "XL", "2XL", "3XL", "4XL"],
    sizeNote: "Relaxed, roomier cut",
    short: "Heavyweight and roomy. Dad bod approved, made for every body",
    specs: [
      "Comfort Colors 1717: heavyweight 100% ring-spun cotton (6.1 oz)",
      "Relaxed, roomier cut for every body, dad bods included",
      "Garment-dyed, so it looks and feels broken-in from day one",
    ],
    shades: [
      { code: "CBK", name: "Black", printful: "Black", hex: "#1b1b1c" },
      { code: "CPP", name: "Pepper", printful: "Pepper", hex: "#514f4c" },
      { code: "CTN", name: "True Navy", printful: "True Navy", hex: "#1e2c4a" },
      { code: "CMS", name: "Moss", printful: "Moss", hex: "#6b7053" },
      { code: "CBJ", name: "Blue Jean", printful: "Blue Jean", hex: "#707e8d" },
      { code: "CBR", name: "Brick", printful: "Brick", hex: "#8d4b54" },
      { code: "CIV", name: "Ivory", printful: "Ivory", hex: "#fff4d9" },
      { code: "CBT", name: "Butter", printful: "Butter", hex: "#ffe09e" },
    ],
  },
  hoodie: {
    id: "hoodie",
    style: "hoodie",
    code: "H",
    name: "Hoodie",
    blank: "Cotton Heritage M2580",
    catalogProductId: 380,
    premium: 24,
    baseCost: 27.84,
    sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL"],
    sizeNote: "Unisex, true to size",
    short: "Premium pullover, soft brushed fleece",
    specs: [
      "Cotton Heritage M2580: soft cotton-poly fleece, brushed inside",
      "Unisex fit, lined hood with drawstrings, front pouch pocket",
      "Ribbed cuffs and waistband",
    ],
    // Only the colors Printful offers in every size, XS to 4XL.
    shades: [
      { code: "HBK", name: "Black", printful: "Black", hex: "#080808" },
      { code: "HCH", name: "Charcoal Heather", printful: "Charcoal Heather", hex: "#463e3d" },
      { code: "HNB", name: "Navy Blazer", printful: "Navy Blazer", hex: "#171f2c" },
      { code: "HCG", name: "Carbon Grey", printful: "Carbon Grey", hex: "#c7c3be" },
      { code: "HWH", name: "White", printful: "White", hex: "#ffffff" },
    ],
  },
  mug: {
    id: "mug",
    style: "mug",
    code: "M",
    name: "Mug",
    blank: "White glossy ceramic mug",
    catalogProductId: 19,
    premium: 0,
    baseCost: 6.07,
    // The art is a full wrap, made at the exact print area size.
    print: { topInches: 0, widthShare: 1, middle: true },
    placement: "default",
    sizes: ["11oz", "15oz"],
    printfulSizes: { "11oz": "11 oz", "15oz": "15 oz" },
    sizeHints: { "11oz": "Classic", "15oz": "Big, +$3" },
    upcharge: { "15oz": 3 },
    extraCost: { "15oz": 2.04 },
    sizeNote: "Dishwasher and microwave safe",
    short: "Glossy white ceramic",
    specs: [
      "Glossy white ceramic, printed all the way around",
      "11 oz: 3.8\" tall, 3.2\" across. 15 oz: 4.7\" tall, 3.3\" across",
      "Dishwasher and microwave safe",
    ],
    shades: [{ code: "MWH", name: "White", printful: "White", hex: "#ffffff" }],
  },
  kids: {
    id: "kids",
    style: "kids",
    code: "K",
    name: "Kids",
    blank: "Bella+Canvas 3001Y",
    catalogProductId: 307,
    premium: -6,
    baseCost: 13.76,
    // Smaller shirts: art a bit narrower and higher.
    print: { topInches: 2, widthShare: 0.8 },
    sizes: ["S", "M", "L", "XL"],
    sizeNote: "Youth sizes, by age",
    sizeHints: { S: "6–8", M: "10–12", L: "14–16", XL: "18–20" },
    short: "Youth version of the athletic tee",
    specs: [
      "Bella+Canvas 3001Y: the same soft cotton blend as the athletic tee, in kids' sizes",
      "Youth S (6–8), M (10–12), L (14–16), XL (18–20)",
      "Pre-shrunk, side-seamed, holds its shape wash after wash",
    ],
    shades: [
      { code: "KBK", name: "Black", printful: "Black", hex: "#131313" },
      { code: "KDG", name: "Dark Grey Heather", printful: "Dark Grey Heather", hex: "#3e3c3d" },
      { code: "KNV", name: "Navy", printful: "Navy", hex: "#0d1529" },
      { code: "KFR", name: "Heather Forest", printful: "Heather Forest", hex: "#4f5549" },
      { code: "KCB", name: "Heather Columbia Blue", printful: "Heather Columbia Blue", hex: "#6495ff" },
      { code: "KPK", name: "Pink", printful: "Pink", hex: "#ffcccf" },
      { code: "KDS", name: "Heather Dust", printful: "Heather Dust", hex: "#e5d9c9" },
      { code: "KAH", name: "Athletic Heather", printful: "Athletic Heather", hex: "#aaa1a2" },
    ],
  },
};

export const fitOrder: Fit[] = ["athletic", "fitted", "dadbod", "hoodie", "kids", "mug"];

/** Blanks a product is sold on: kids tees only for designs marked kids, mugs only when asked for. */
export function fitsFor(p: Product): Fit[] {
  return fitOrder.filter(
    (f) => (fits[f].style !== "kids" || p.kids) && (fits[f].style !== "mug" || p.onlyFits?.includes(f)) && (!p.onlyFits || p.onlyFits.includes(f)),
  );
}
export const DEFAULT_FIT: Fit = "athletic";

/** The blank a product page opens on: athletic, or the first one it's sold on. */
export function mainFit(p: Product): Fit {
  const list = fitsFor(p);
  return list.includes(DEFAULT_FIT) ? DEFAULT_FIT : list[0];
}

/** Extra charged for a size (2XL+ on shirts, 15 oz on mugs). */
export function upchargeFor(fit: Fit, size: string) {
  return fits[fit].upcharge?.[size] ?? (fits[fit].upcharge ? 0 : sizeUpcharge[size] ?? 0);
}

/** Extra Printful charges for a size. */
export function extraCostFor(fit: Fit, size: string) {
  return fits[fit].extraCost?.[size] ?? (fits[fit].extraCost ? 0 : sizeUpcharge[size] ?? 0);
}

/** Printful's charge for adding a back print. */
export const BACK_PRINT_COST = 5.95;

/** Extra charge per size, matching Printful's own upcharge on every blank. */
export const sizeUpcharge: Record<string, number> = { "2XL": 2, "3XL": 4, "4XL": 6 };

/** True when a shirt is dark enough to need the light-ink version of a design. */
export function isDarkShirt(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.22;
}

/** Find a shade by its code, along with the fit it belongs to. */
export function findShade(code: string): { fit: FitInfo; shade: Shade } | undefined {
  for (const fit of Object.values(fits)) {
    const shade = fit.shades.find((s) => s.code === code);
    if (shade) return { fit, shade };
  }
}

/** Shades a product can be printed on in a fit (none if the product isn't sold on that blank). */
export function shadesFor(p: Product, fit: Fit) {
  if (!fitsFor(p).includes(fit)) return [];
  const all = fits[fit].shades;
  return p.darkShirtsOnly ? all.filter((s) => isDarkShirt(s.hex)) : all;
}

export type Product = {
  slug: string;
  /** Short product code used in SKUs. Never change once orders exist. */
  code: string;
  name: string;
  collection: CollectionId;
  /** Base price in dollars: athletic fit, XS to XL (or its only blank, e.g. an 11 oz mug). */
  price: number;
  /** Shade shown on the shop card (an athletic-fit code). */
  shade: string;
  /** For designs that only read on dark shirts (e.g. silver duct tape). */
  darkShirtsOnly?: boolean;
  /** Also sold as a kids tee. */
  kids?: boolean;
  /** Kept off the shop and home page; only reachable by its URL (e.g. a test product). */
  hidden?: boolean;
  /** Limit the blanks it's sold on. */
  onlyFits?: Fit[];
  /** Sold at Printful's cost (owner test orders): no markup, no donation. */
  atCost?: boolean;
  hasBack?: boolean;
  /** Optional design choice, e.g. "wife" vs "kids". */
  variants?: { label: string; options: string[] };
  /** Short line under the name. */
  blurb: string;
  /** The story behind the shirt, in Jonathan's voice. */
  story: string;
  /** Where it comes from in Still Moving, if anywhere. */
  chapter?: string;
};

const TEE = 30;

export const products: Product[] = [
  // ---- Hidden test product, for placing a real test order ----
  {
    slug: "big-nick-energy",
    code: "BN01",
    name: "Big Nick Energy",
    collection: "dad-jokes",
    price: TEE,
    shade: "ATH",
    hidden: true,
    onlyFits: ["athletic", "dadbod"],
    atCost: true,
    blurb: "Test product at cost. Not in the shop.",
    story: "A hidden shirt for testing real orders from checkout to Printful. Only reachable by its link.",
  },
  // ---- Mugs ----
  {
    slug: "daily-dad-joke-mug",
    code: "MG01",
    name: "Daily Dad Joke Mug",
    collection: "dad-jokes",
    price: 22,
    shade: "MWH",
    // Hidden until the QR code points at a domain we own (JOKE_URL in lib/site.ts).
    hidden: true,
    onlyFits: ["mug"],
    blurb: "Scan it for a new dad joke every day. Same delivery.",
    story:
      "Scan the code on the side and today's joke is waiting, with a new one every morning. Read it over coffee. Tell it at breakfast. Wait for the groan. Do it again tomorrow.",
  },
  // ---- WobbleStrong ----
  {
    slug: "wobble-strong",
    code: "WS01",
    name: "Wobble Strong",
    collection: "wobblestrong",
    price: TEE,
    shade: "HNV",
    kids: true,
    blurb: "The original. Crown included.",
    story:
      "First it was Livestrong. Then BostonStrong. At home, we never called it ataxia. We called it my wobbliness. Wobbly, but strong. WobbleStrong. Fits more people than me.",
    chapter: "Own Your Wobble",
  },
  {
    slug: "own-your-wobble",
    code: "WS02",
    name: "Own Your Wobble",
    collection: "wobblestrong",
    price: TEE,
    shade: "DGH",
    kids: true,
    blurb: "I didn't pick this. I can pick what I do with it.",
    story:
      "I didn't pick this disease. I can pick what I do with it. That's the last line of the chapter where WobbleStrong was born. Your wobble might look different. Same rule applies.",
    chapter: "Own Your Wobble",
  },
  {
    slug: "proudly-off-balance",
    code: "WS03",
    name: "Proudly Off Balance",
    collection: "wobblestrong",
    price: TEE,
    shade: "HDS",
    kids: true,
    blurb: "The badge, worn loud.",
    story:
      "Everybody wobbles. Mine is just easier to spot. Wear yours like a medal.",
  },
  {
    slug: "left-right-repeat",
    code: "WS04",
    name: "Left. Right. Repeat.",
    collection: "wobblestrong",
    price: TEE,
    shade: "HDT",
    kids: true,
    blurb: "Instructions, for when your feet forget.",
    story:
      "At one point my brain forgot how to swing my arms when I walk. Walking became something I had to think about: left, right, repeat. It's the same way I got through an Ironman. You can conquer a lot if you just don't stop.",
    chapter: "Placebo",
  },
  {
    slug: "wicked-wobbly",
    code: "WS05",
    name: "Wicked Wobbly",
    collection: "wobblestrong",
    price: TEE,
    shade: "HFR",
    kids: true,
    blurb: "New England, translated.",
    story:
      "I grew up on a lake in New England, trained through New England winters, and now wobble down New England sidewalks. Some things just need the right adverb. No accent required.",
  },

  // ---- Still Moving ----
  {
    slug: "still-moving",
    code: "WS06",
    name: "Still Moving. (Slowly.)",
    collection: "still-moving",
    price: TEE + 4, // back print costs extra at Printful (estimate)
    hasBack: true,
    shade: "HDS",
    kids: true,
    blurb: "Front: Still moving. Back: Slowly.",
    story:
      "When people ask how I'm doing, I say, \"Still moving.\" For me, it's literal. But most people I know are doing the same thing: juggling work, kids, practices, family, and their own health, just trying to keep going. We're all still moving. Some of us just a little slower.",
    chapter: "Hi Hungry, I'm Dad",
  },
  {
    slug: "not-drunk",
    code: "WS07",
    name: "Not Drunk. Brain Damage.",
    collection: "still-moving",
    price: TEE,
    shade: "BKH",
    blurb: "The shirt I joked about on a cruise ship.",
    story:
      "On a family cruise, I tripped over nothing on my way out of the dining room, with hundreds of people watching. I joked to Katie that I needed a shirt to explain it. For me, it's the truth. For you, it might be an alibi. We don't judge.",
    chapter: "Placebo",
  },
  {
    slug: "duct-tape-mom",
    code: "WS08",
    name: "Duct Tape Mom",
    collection: "still-moving",
    price: TEE,
    shade: "BKH",
    kids: true,
    darkShirtsOnly: true,
    blurb: "The first WobbleStrong shirt, 15 years early.",
    story:
      "I ran my first race on Mother's Day in a homemade duct-tape MOM shirt. The tape didn't hold. Moms always do. This one's for the moms who show up, cheer too loud, and hold everything together with whatever's handy.",
    chapter: "Duct Tape",
  },
  {
    slug: "eat-an-elephant",
    code: "WS09",
    name: "One Bite at a Time",
    collection: "still-moving",
    price: TEE,
    shade: "ATH",
    kids: true,
    blurb: "The best way to eat an elephant.",
    story:
      "After a breakup, I bought a bike off Craigslist and went for a one-mile run. The next day, I did it again. That's how I started my journey to Ironman, and everything harder that came later. Whatever your elephant is, start with one bite.",
    chapter: "The Quiet Apartment",
  },

  // ---- Dad Jokes ----
  {
    slug: "hi-hungry",
    code: "WS10",
    name: "Hi Hungry, I'm Dad",
    collection: "dad-jokes",
    price: TEE,
    shade: "HMV",
    blurb: "Three eye rolls. Guaranteed.",
    story:
      "Somebody in every house says \"I'm hungry\" about forty times a day. There's only one right answer. Expect eye rolls. Say it anyway.",
    chapter: "Hi Hungry, I'm Dad",
  },
  {
    slug: "sit-down-comedian",
    code: "WS11",
    name: "Sit-Down Comedian",
    collection: "dad-jokes",
    price: TEE,
    shade: "HNV",
    blurb: "Standing is optional. The jokes aren't.",
    story:
      "I've got some balance problems. But honestly, the jokes need the chair more than I do. Doesn't matter who's telling them.",
  },
  {
    slug: "same-joke",
    code: "WS12",
    name: "Same Joke. Every Time.",
    collection: "dad-jokes",
    price: TEE,
    shade: "HDS",
    blurb: "Consistency is a virtue.",
    story: "If it worked the first time, it'll work the fortieth. Ask my kids. Or anyone who lives with a dad.",
  },
  {
    slug: "wicked-punny",
    code: "WS13",
    name: "Wicked Punny",
    collection: "dad-jokes",
    price: TEE,
    shade: "HDT",
    kids: true,
    blurb: "A New England dad joke about dad jokes.",
    story: "In New England, \"wicked\" makes everything better. Wicked good. Wicked smart. Wicked punny. Two out of three ain't bad.",
  },
  {
    slug: "a-parent",
    code: "WS14",
    name: "a·par·ent (adj.)",
    collection: "dad-jokes",
    price: TEE,
    shade: "ATH",
    blurb: "The moment a joke becomes a dad joke.",
    story: "Look it up. It's in the dictionary, somewhere between \"apparent\" and \"a parent.\" Probably.",
  },
  {
    slug: "zero-days",
    code: "WS15",
    name: "0 Days Since Last Dad Joke",
    collection: "dad-jokes",
    price: TEE,
    shade: "DGH",
    blurb: "The streak has never made it to one.",
    story: "Every dad joke resets the counter. I once tried to go a whole day without one. I made it to breakfast.",
  },
  {
    slug: "tell-my-wife",
    code: "WS16",
    name: "Tell My Wife I'm Funny",
    collection: "dad-jokes",
    price: TEE,
    shade: "HDS",
    variants: { label: "Design", options: ["Wife", "Kids"] },
    blurb: "Pick your audience. They still won't laugh.",
    story:
      "Coworkers laugh. Strangers laugh. Even my doctor laughs. The toughest room is always the one at home.",
  },
  {
    slug: "worlds-okayest",
    code: "WS17",
    name: "World's Okayest Dad Jokes",
    collection: "dad-jokes",
    price: TEE,
    shade: "HFR",
    blurb: "Award-adjacent.",
    story: "Not the best. Not the worst. Consistently, reliably, aggressively okay.",
  },
];

/** Products shown in the shop (hidden ones left out). */
export const listed = products.filter((p) => !p.hidden);

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function getCollection(id: CollectionId) {
  return collections.find((c) => c.id === id)!;
}

/**
 * The SKU for one exact shirt, e.g. "WS06-HNV-L" or "WS16-CIV-M-K".
 * The middle part is the shade, which also identifies the fit (blank).
 * It's the external ID of the matching Printful variant.
 */
export function skuFor(p: Product, shadeCode: string, size: string, variant?: string) {
  const parts = [p.code, shadeCode, size];
  if (variant) parts.push(variant.slice(0, 1).toUpperCase());
  return parts.join("-");
}

/** Price of one shirt in a fit and size, in dollars. */
export function priceFor(p: Product, fit: Fit, size: string) {
  if (p.atCost) return Math.round((fits[fit].baseCost + extraCostFor(fit, size) + (p.hasBack ? BACK_PRINT_COST : 0)) * 100) / 100;
  return p.price + fits[fit].premium + upchargeFor(fit, size);
}

/** Server-side check that a cart line describes a real, sellable shirt. */
export function resolveLine(line: { slug?: unknown; shade?: unknown; size?: unknown; variant?: unknown; qty?: unknown }) {
  const p = typeof line.slug === "string" ? getProduct(line.slug) : undefined;
  if (!p || typeof line.shade !== "string") return null;
  const found = findShade(line.shade);
  if (!found || !shadesFor(p, found.fit.id).includes(found.shade)) return null;
  if (typeof line.size !== "string" || !found.fit.sizes.includes(line.size)) return null;
  let variant: string | undefined;
  if (p.variants) {
    if (typeof line.variant !== "string" || !p.variants.options.includes(line.variant)) return null;
    variant = line.variant;
  }
  const qty = Number(line.qty);
  if (!Number.isInteger(qty) || qty < 1 || qty > 20) return null;
  return {
    product: p,
    fit: found.fit,
    shade: found.shade,
    size: line.size,
    variant,
    qty,
    unitPrice: priceFor(p, found.fit.id, line.size),
    sku: skuFor(p, found.shade.code, line.size, variant),
  };
}

/** Turn a SKU back into a cart line (the reverse of skuFor). Null if it isn't sellable. */
export function parseSku(sku: string, qty = 1) {
  const [code, shade, size, letter] = sku.split("-");
  const p = products.find((x) => x.code === code);
  if (!p) return null;
  const variant = letter ? p.variants?.options.find((o) => o[0].toUpperCase() === letter) : undefined;
  return resolveLine({ slug: p.slug, shade, size, variant, qty });
}

export function formatPrice(n: number) {
  const c = Math.round(n * 100);
  return c % 100 === 0 ? `$${c / 100}` : `$${(c / 100).toFixed(2)}`;
}
