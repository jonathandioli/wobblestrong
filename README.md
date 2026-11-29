# WobbleStrong

Storefront for WobbleStrong, the clothing brand launching with *Still Moving*.
Customers pay through Stripe Checkout, and each paid order goes to Printful automatically.

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run dev                  # http://localhost:3000
```

The site runs without any keys. Checkout just says "not connected yet" until the Stripe key is set.

## Fits

Every design comes as a T-shirt in three fits, or as a hoodie; designs marked `kids: true` in `lib/products.ts` also come as a kids tee. Shoppers pick the style, then the fit (tees only).

| Fit | Blank | Price | Sizes | Colors |
| --- | --- | --- | --- | --- |
| Athletic fit (default) | Bella+Canvas 3001 (heather colors only; Printful catalog 71) | base price | XS–4XL | 8 heathers |
| Fitted (women's cut) | Bella+Canvas 6400 (Printful catalog 360) | base + $2 | S–3XL | 8 colors |
| Relaxed fit (the dad bod one) | Comfort Colors 1717, heavyweight, garment-dyed | base + $4 | S–4XL | 8 colors |
| Hoodie | Cotton Heritage M2580 (Printful catalog 380) | base + $24 | XS–4XL | 5 colors (the only ones Printful has in every size) |
| Kids tee | Bella+Canvas 3001Y (Printful catalog 307) | base − $6 | Youth S–XL | 8 colors |

2XL and up cost +$2/+$4/+$6, the same as Printful's upcharge. Shirt colors don't need to match the brand. Each design has a light-ink and a dark-ink version, and the site and Printful pick one based on how dark the shirt is. Duct Tape Mom is only sold on dark shirts, because silver tape disappears on light ones.

SKUs look like `WS06-HNV-L`: the product code, then the color code (which also says the fit), then the size, plus a letter for design choices like Wife/Kids.

## Donations and size swaps

Each product page and the bag show an estimated donation: 25% of the shirt's profit, where profit = price − Printful's charge (blank, front print, $5.95 per back print) − Stripe's card fee (2.9% + 30¢). Shipping is left out because the shipping charge roughly covers it. Discount codes aren't counted, so a discounted order donates a little less than shown. The math is in `lib/donation.ts`.

Every order gets an order number (e.g. `WS-7KQ2MX`). It appears on the confirmation page and in the Stripe payment description. At `/exchange`, a customer enters their email and order number, picks a shirt and new size, and chooses one of:

- **Keep the donation** (`SWAP_KEEP_DONATION`, flat $18): about Printful's charge for a standard shirt plus shipping (~$17.48). The original donation stays. On bigger sizes, relaxed fit or back prints, which cost up to ~$32, you cover the difference.
- **Pay shipping & handling** (`SWAP_HANDLING`, $9.99): the original shirt's donation covers the rest instead.

Either way it becomes a normal paid order that goes to Printful as usual. The customer keeps the first shirt. Swaps are open for 45 days after the order, one per shirt bought. There's no database: orders are looked up in Stripe by email.

## How an order flows

1. **Bag → Checkout.** `app/api/checkout/route.ts` re-checks every item against `lib/products.ts`, so prices can't be tampered with in the browser. It confirms each exact shirt (SKU) exists in Printful, then opens a Stripe Checkout page.
2. **Stripe** takes payment, the shipping address, a phone number, and (optionally) sales tax. Promo codes from your Stripe dashboard work too.
3. **Webhook.** Stripe calls `app/api/stripe/webhook/route.ts`, which creates the Printful order. It's safe if Stripe sends the same event twice, because the Stripe payment ID becomes the Printful order ID and repeats are skipped. If Printful is down, the webhook fails on purpose so Stripe retries (for up to 3 days).
4. **Printful** prints and ships. While `PRINTFUL_AUTO_CONFIRM=false`, orders wait as drafts in Printful until you click Confirm. That's a good way to check the first few by hand.
5. **n8n (optional).** Every order and every failure is POSTed to `N8N_ORDER_WEBHOOK_URL`.
6. The customer lands on `/order/success`, which clears their bag.

## Going live, step by step

1. **Printful:** create a store of type "Manual order platform / API". Create an API token (Settings → API) and put it in `.env.local` as `PRINTFUL_API_TOKEN`, plus `PRINTFUL_STORE_ID` if needed.
2. **Print files:** export each design twice as a 4500×5400 px transparent PNG: light ink (`onDark`) and dark ink (`onLight`). Put them in `public/print/` (or anywhere public), then list them in `printful/print-files.json` (it has examples). Each shirt color gets the right version automatically, on both fits.
3. **Colors:** the blanks and colors live in `lib/products.ts` (`fits`). Run `npm run printful:sync -- --colors` to see what each blank offers. The sync refuses to run if a color or size doesn't exist.
4. **Create the products:** run `npm run printful:sync` to preview, then `npm run printful:sync -- --apply`. It creates one Printful product per design and fit (e.g. `WS06-A`, `WS06-D`) in every color and size, with the SKU the site uses (e.g. `WS06-HNV-L`). Check the mockups in Printful.
5. **Stripe:** put your test secret key in `STRIPE_SECRET_KEY`. For local webhooks, install the Stripe CLI, run the command below, and copy the `whsec_...` it prints into `STRIPE_WEBHOOK_SECRET`:

   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```
6. **Place a test order** with card `4242 4242 4242 4242`. A draft should appear in Printful.
7. **Deploy** (Vercel is easiest for Next.js). Set the same env vars there, with `NEXT_PUBLIC_SITE_URL` set to your domain. In Stripe → Developers → Webhooks, add `https://yourdomain/api/stripe/webhook` with the events `checkout.session.completed` and `checkout.session.async_payment_succeeded`, and use that endpoint's signing secret.
8. **Before launch:** switch to live Stripe keys, decide on Stripe Tax (`STRIPE_AUTOMATIC_TAX=on`), and set real prices and shipping in `lib/products.ts` and `lib/shipping.ts`. Turn on Printful's own shipping-notification emails, or use n8n for them.

## n8n payload

`POST` to your n8n Webhook node, JSON:

```json
{
  "event": "order.created",
  "at": "2026-11-28T18:00:00.000Z",
  "stripe_session_id": "cs_...", "stripe_payment_intent": "pi_...",
  "email": "buyer@example.com", "name": "Pat Example",
  "amount_subtotal": 90, "amount_shipping": 5.99, "amount_tax": 0, "amount_discount": 0, "amount_total": 95.99,
  "printful_order_id": 123456, "printful_status": "draft",
  "printful_costs": { "subtotal": "25.90", "shipping": "4.75", "tax": "0.00", "total": "30.65" },
  "order_number": "WS-7KQ2MX", "kind": "order",
  "items": [{ "sku": "WS06-HNV-L", "name": "Still Moving. (Slowly.)", "quantity": 2, "price": 34 }],
  "donation": 7.42,
  "ship_to": { "city": "Boston", "state": "MA", "country": "US" }
}
```

A size swap sends the same event with `"kind": "size_swap"`, `swap_of` (`ORDER:SKU`), `swap_option` (`cost` or `donation`), and `donation` set to `0` or a negative amount (the original shirt's donation that paid for the swap). Add up `donation` across all rows for what you owe the lab.

`order.failed` has the same Stripe fields plus `reason` and `will_retry`. Good first workflow: Webhook → Google Sheets (append row) → Slack or Gmail. Each row also has Stripe's total and Printful's real cost, so you can check the estimate against actual numbers.

## Where things live

| What | File |
| --- | --- |
| Every product (name, SKU code, price, story) | `lib/products.ts` |
| Fits, blanks, colors, size upcharges | `fits` in `lib/products.ts` |
| Shipping rates | `lib/shipping.ts` |
| Shirt artwork mockups for the site | `components/designs.tsx` |
| Logo and crown mark (real brand files) | `public/brand/`, `components/Logo.tsx`, `components/Crown.tsx` |
| Checkout, webhook, order confirmation | `app/api/checkout/`, `app/api/stripe/webhook/`, `app/order/success/` |
| Printful and n8n helpers | `lib/server/` |
| Printful product setup | `scripts/printful-sync.mts`, `printful/` |

Never change a product's `code` once orders exist. It's part of every SKU.

## Still placeholder

- Prices ($30 athletic, $34 relaxed) and shipping ($5.99, free over $75). Printful charges about $11.92 for a 3001 and $15.60 for a 1717 (XS–XL, before printing), so check margins once you have real print costs.
- Fit and fabric copy (`fits` in `lib/products.ts`) and shipping copy (`components/ProductBuy.tsx`).
- Email signup (`components/Signup.tsx`).
- Footer help links (shipping, size guide, contact).
- The Cause page wording: confirm with Caleigh / Yale, including how the 25% gets to the lab.

## Product photos

Product pages show photos when they exist for the selected color, and the drawn shirt otherwise.

1. Download Printful's **flat-lay** mockup with a transparent background for each design and color.
2. Save it to `mockups/` as `<product-slug>-<color>.png`, e.g. `duct-tape-mom-black-heather.png`. The color must be one the site sells.
3. Optional: also save the **ghost** front view as `<product-slug>-<color>-ghost.png`, and for two-sided shirts the back view as `<product-slug>-<color>-back.png`.
4. Run `node scripts/compose-mockups.mjs`.

The script puts each flat-lay on every backdrop in `scenes/`: `studio.png` is the plain main image, and the rest are lifestyle scenes. Ghost and back views go on the studio backdrop only, without a shadow. Product pages show them in this order: ghost (main image), lifestyle scenes, studio, back. A two-sided shirt without a back photo still shows the drawn back. The script writes web copies to `public/products/<slug>/<shade>/` and lists them in `lib/photos.json`.
