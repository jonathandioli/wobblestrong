import type { Metadata } from "next";
import Link from "next/link";
import { CrownMark } from "@/components/Crown";
import { JokeReveal } from "@/components/JokeReveal";
import { jokeFor } from "@/lib/jokes";
import { getProduct } from "@/lib/products";
import { MUG_SLUG } from "@/lib/site";

export const metadata: Metadata = { title: "Today's dad joke", description: "A new dad joke every day." };

// The QR code on the mug points here. Re-rendered every few minutes, so the
// joke turns over shortly after midnight Eastern.
export const revalidate = 300;

export default function JokePage() {
  const { joke, number, ymd } = jokeFor();
  const shirt = joke.shirt ? getProduct(joke.shirt) : undefined;
  const date = new Date(`${ymd}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });

  return (
    <section className="section joke-page">
      <div className="wrap">
        <div className="joke-card">
          <div className="joke-eyebrow">
            <CrownMark size={22} color="var(--gold-2)" />
            <span>Dad joke of the day · {date}</span>
          </div>
          <JokeReveal key={number} setup={joke.setup} punchline={joke.punchline} shirt={shirt && !shirt.hidden ? { href: `/shop/${shirt.slug}`, name: shirt.name } : undefined} />
          <p className="joke-tomorrow">Back tomorrow with another one. Sorry in advance.</p>
        </div>

        <div className="joke-more">
          <p>
            Brought to you by WobbleStrong. 25% of our profit goes to rare disease research.{" "}
            <Link href="/cause">Here&apos;s where it goes</Link>.
          </p>
          <div className="joke-links">
            <Link href={`/shop/${MUG_SLUG}`} className="btn btn-dark">Get the mug</Link>
            <Link href="/shop?c=dad-jokes" className="btn btn-ghost">Dad joke shirts</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
