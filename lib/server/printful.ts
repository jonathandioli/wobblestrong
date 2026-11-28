import "server-only";

const BASE = process.env.PRINTFUL_API_BASE || "https://api.printful.com";

export class PrintfulError extends Error {
  constructor(message: string, public status: number, public body?: unknown) {
    super(message);
  }
}

export function printfulConfigured() {
  return Boolean(process.env.PRINTFUL_API_TOKEN);
}

async function pf<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${process.env.PRINTFUL_API_TOKEN}`,
    "Content-Type": "application/json",
  };
  if (process.env.PRINTFUL_STORE_ID) headers["X-PF-Store-Id"] = process.env.PRINTFUL_STORE_ID;
  const res = await fetch(`${BASE}${path}`, { ...init, headers: { ...headers, ...(init.headers as object) }, cache: "no-store" });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = body?.error?.message || body?.result || res.statusText;
    throw new PrintfulError(`Printful ${res.status}: ${msg}`, res.status, body);
  }
  return body?.result as T;
}

// ---- Is a SKU set up in Printful? (cached so checkout stays fast) ----
const seen = new Map<string, { ok: boolean; at: number }>();
const TTL = 10 * 60 * 1000;

export async function skuExists(sku: string): Promise<boolean> {
  const hit = seen.get(sku);
  if (hit && Date.now() - hit.at < TTL) return hit.ok;
  try {
    await pf(`/store/variants/@${encodeURIComponent(sku)}`);
    seen.set(sku, { ok: true, at: Date.now() });
    return true;
  } catch (e) {
    if (e instanceof PrintfulError && e.status === 404) {
      seen.set(sku, { ok: false, at: Date.now() });
      return false;
    }
    throw e;
  }
}

// ---- Orders ----
export type Recipient = {
  name: string;
  address1: string;
  address2?: string;
  city: string;
  state_code?: string;
  country_code: string;
  zip: string;
  email?: string;
  phone?: string;
};

export type PrintfulOrder = {
  id: number;
  external_id: string;
  status: string;
  costs?: { subtotal: string; shipping: string; tax: string; total: string };
};

export async function findOrder(externalId: string): Promise<PrintfulOrder | null> {
  try {
    return await pf<PrintfulOrder>(`/orders/@${encodeURIComponent(externalId)}`);
  } catch (e) {
    if (e instanceof PrintfulError && e.status === 404) return null;
    throw e;
  }
}

export async function createOrder(input: {
  externalId: string;
  recipient: Recipient;
  items: { sku: string; quantity: number; retailPrice: string }[];
}): Promise<PrintfulOrder> {
  const confirm = process.env.PRINTFUL_AUTO_CONFIRM === "true";
  return pf<PrintfulOrder>(`/orders?confirm=${confirm}`, {
    method: "POST",
    body: JSON.stringify({
      external_id: input.externalId,
      shipping: "STANDARD",
      recipient: input.recipient,
      items: input.items.map((i) => ({
        external_variant_id: i.sku,
        quantity: i.quantity,
        retail_price: i.retailPrice,
      })),
    }),
  });
}
