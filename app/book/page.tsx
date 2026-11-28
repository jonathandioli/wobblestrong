import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Signup } from "@/components/Signup";

export const metadata: Metadata = { title: "Still Moving, the book", description: "A story of what it takes to keep going. By Jonathan Dioli." };

export default function Book() {
  return (
    <>
      <section className="section">
        <div className="wrap book book-page">
          <div className="book-cover">
            <Image src="/book/still-moving-cover.jpg" alt="Still Moving by Jonathan Dioli, book cover" width={927} height={1400} priority sizes="(max-width: 860px) 260px, 380px" />
          </div>
          <div>
            {/* The cover already shows the title and subtitle, so the heading is for screen readers and search only. */}
            <h1 className="sr-only">Still Moving: A story of what it takes to keep going</h1>
            {/* Back-cover copy */}
            <p className="book-lede">
              In October 2023, Jonathan Dioli woke up and the ceiling fan above his bed was double.
            </p>
            <p>
              It took a year, twenty-nine rounds of steroids, and a seizure on his kids&apos; first day of school to find
              out why.
            </p>
            <p>
              The answer was Kelch-11, an autoimmune disease so rare that fewer than 150 cases have been confirmed
              worldwide. His sister&apos;s wedding had more guests.
            </p>
            <p>
              Still Moving is a dad&apos;s account of what came next. Chemo that didn&apos;t seem to be working. A week at
              Mayo Clinic in a wheelchair he hated. A stem cell line at Yale named after his kids. And a house where
              everyone yells &ldquo;I&apos;m okay!&rdquo; every time something hits the floor.
            </p>
            <p>
              It&apos;s also about everything that came before: a breakup, a Craigslist bike, an Ironman marathon walked
              from one telephone pole to the next, and the people who showed up years later with rides, food, and muscles.
            </p>
            <p className="book-tagline">Funny, unsentimental, and honest about the parts that don&apos;t resolve.</p>
            <h2 className="small-head">Coming soon</h2>
            <p className="muted">WobbleStrong launches alongside the book. Leave your email and you&apos;ll hear when both are ready.</p>
            <Signup />
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="wrap">
          <div className="parts">
            <div className="part">
              <div className="num">Part I</div>
              <h3>Solid Ground</h3>
              <p>Great Pond summers, a Craigslist bike, a duct tape shirt, an Ironman, and a house full of family.</p>
            </div>
            <div className="part">
              <div className="num">Part II</div>
              <h3>The Dark</h3>
              <p>Double vision, a seizure, chemo that didn&apos;t seem to work, and the search for a name.</p>
            </div>
            <div className="part">
              <div className="num">Part III</div>
              <h3>Climbing</h3>
              <p>Stable or better. Driving again. A stem cell line called DZL. And a joke about a shirt.</p>
            </div>
          </div>
          <p style={{ marginTop: 40 }}>
            <Link href="/shop?c=still-moving" className="btn btn-ghost">Shirts from the book</Link>
          </p>
        </div>
      </section>
    </>
  );
}
