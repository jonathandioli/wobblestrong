import "server-only";

/**
 * Sends order events to n8n (or anything that accepts a JSON POST).
 * Never throws: a broken notification must not break an order.
 */
export async function notify(event: "order.created" | "order.failed", data: Record<string, unknown>) {
  const url = process.env.N8N_ORDER_WEBHOOK_URL;
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event, at: new Date().toISOString(), ...data }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (e) {
    console.error("[notify] n8n webhook failed", e);
  }
}
