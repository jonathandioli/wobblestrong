import type { Metadata } from "next";
import Link from "next/link";
import { SizeSwap } from "@/components/SizeSwap";
import { SWAP_WINDOW_DAYS } from "@/lib/donation";

export const metadata: Metadata = { title: "Swap a size", description: "Wrong size? Get your WobbleStrong shirt in the right one." };

export default async function Exchange({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams;
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>Swap a size</h1>
          <p>
            Wrong size? We&apos;ll print you a new one. Your order number is on your receipt email and your order
            confirmation page. Swaps are open for {SWAP_WINDOW_DAYS} days after you order.
          </p>
        </div>
      </section>
      <section className="section swap-section">
        <div className="wrap swap-wrap">
          <SizeSwap initialOrder={typeof order === "string" ? order.slice(0, 12) : ""} />
          <p className="muted small swap-foot">
            Misprinted or damaged? That one&apos;s on us, no swap needed. See <Link href="/shipping">shipping &amp; returns</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
