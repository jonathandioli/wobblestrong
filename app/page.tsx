import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ProductCard } from "@/components/ProductCard";
import { Signup } from "@/components/Signup";
import { Tee } from "@/components/Tee";
import { getProduct, products } from "@/lib/products";

const featured = ["own-your-wobble", "still-moving", "hi-hungry", "not-drunk", "a-parent", "proudly-off-balance", "duct-tape-mom", "zero-days"]
  .map((s) => getProduct(s)!)
  .filter(Boolean);

const marquee = ["OWN YOUR WOBBLE", "STILL MOVING", "LEFT. RIGHT. REPEAT.", "PROUDLY OFF BALANCE", "HI HUNGRY, I'M DAD", "EVERYBODY WOBBLES"];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <Logo tone="cream" className="hero-logo" priority />
            <h1>Everybody wobbles.</h1>
            <p className="hero-sub">
              Shirts for anyone who has ever stumbled. Born from the memoir Still Moving, with 25% of profits going to
              rare disease research.
            </p>
            <div className="hero-ctas">
              <Link href="/shop" className="btn btn-gold">Shop the first drop</Link>
              <Link href="/story" className="btn btn-ghost">Read the story</Link>
            </div>
          </div>
          <div className="hero-art">
            <Tee slug="wobble-strong" shade="HDS" className="hero-tee" label="Wobble Strong shirt in Heather Dust" />
            <svg className="hero-badge" viewBox="0 0 200 200" aria-hidden="true">
              <defs>
                <path id="badge-circle" d="M100 100 m -78 0 a 78 78 0 1 1 156 0 a 78 78 0 1 1 -156 0" />
              </defs>
              <circle cx="100" cy="100" r="96" fill="var(--gold)" />
              <text fill="var(--ink)" style={{ fontFamily: "var(--font-sans)", fontWeight: 800, fontSize: 17 }}>
                <textPath href="#badge-circle" textLength="482" lengthAdjust="spacing">PROUDLY ✦ OFF BALANCE ✦ PROUDLY ✦ OFF BALANCE ✦</textPath>
              </text>
              <g transform="translate(62 60) scale(.76)" fill="none" stroke="var(--ink)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"><path d="M20 78 L14 38 L35 56 L51 26 L66 55 L88 36 L83 78" /><path d="M13 90 C 36 78, 66 78, 92 86" /></g>
            </svg>
          </div>
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...marquee, ...marquee, ...marquee, ...marquee].map((m, i) => (
            <span key={i}>{m}</span>
          ))}
        </div>
      </div>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <h2>The first drop</h2>
            <p>The brand, the book, and the jokes my family has heard a few hundred times.</p>
          </div>
          <div className="collections">
            <Link href="/shop?c=wobblestrong" className="collection c-navy">
              <h3>WobbleStrong</h3>
              <p>For anyone who has ever stumbled.</p>
              <Tee slug="proudly-off-balance" shade="CIV" className="collection-tee" />
            </Link>
            <Link href="/shop?c=still-moving" className="collection c-cream">
              <h3>Still Moving</h3>
              <p>Straight out of the book.</p>
              <Tee slug="still-moving" shade="HNV" className="collection-tee" />
            </Link>
            <Link href="/shop?c=dad-jokes" className="collection c-gold">
              <h3>Dad Jokes</h3>
              <p>Same joke. Every time.</p>
              <Tee slug="hi-hungry" shade="DGH" className="collection-tee" />
            </Link>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="wrap">
          <div className="section-head">
            <h2>Fan favorites (probably)</h2>
            <Link href="/shop" className="btn btn-ghost">See all {products.length}</Link>
          </div>
          <div className="grid">
            {featured.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap origin">
          <div className="origin-stack">
            <span>Wobbly.</span>
            <span>Strong.</span>
            <Logo tone="charcoal" className="origin-logo" />
          </div>
          <div>
            <h2 className="origin-head">It started as a joke about a shirt.</h2>
            <p className="muted">
              In late 2023 my vision doubled and my balance went with it. It took a year, a lot of doctors, and one
              very good lab to find out why. At home we never called it ataxia. We called it my wobbliness. One night
              I joked to some friends that I should put it on a shirt. I was only half joking.
            </p>
            <Link href="/story" className="btn btn-dark">The whole story</Link>
          </div>
        </div>
      </section>

      <section className="section cause-band">
        <div className="wrap cause-grid">
          <div className="big-num">25%</div>
          <div>
            <h2>A quarter of every profit funds the lab that found my answer.</h2>
            <p>
              Caleigh Mandel-Brehm ran the test that discovered Kelch-11, the disease I have. Today she runs her own lab
              at Yale. There are fewer than 150 confirmed cases in the world, and a lot more people still waiting for a
              name for what&apos;s wrong with them.
            </p>
            <Link href="/cause" className="btn btn-ghost">About the cause</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap book">
          <Link href="/book" className="book-cover">
            <Image src="/book/still-moving-cover.jpg" alt="Still Moving by Jonathan Dioli, book cover" width={927} height={1400} sizes="(max-width: 860px) 260px, 340px" />
          </Link>
          <div>
            <h2>Still Moving</h2>
            <p className="book-sub">A story of what it takes to keep going</p>
            <p>
              In 2023, I woke up and the ceiling fan above my bed was double. That was the beginning of a year no one
              could explain. The book braids two stories: a man training for an Ironman, and the same man navigating a
              rare disease that took more than a year to name.
            </p>
            <p className="muted">WobbleStrong launches with the book. Get a note when both are ready.</p>
            <Signup />
          </div>
        </div>
      </section>
    </>
  );
}
