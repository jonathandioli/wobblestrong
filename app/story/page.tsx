import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "The Story", description: "How a joke about a shirt became WobbleStrong." };

// Adapted from "Own Your Wobble" and "Hi Hungry, I'm Dad" in Still Moving.
export default function Story() {
  return (
    <>
      <section className="long-hero">
        <div className="wrap">
          <h1>
            It started as a joke about a shirt.
          </h1>
          <p>WobbleStrong was inspired by my wobble. But it&apos;s for anyone who has ever stumbled. Which is everybody.</p>
        </div>
      </section>

      <section className="section">
        <article className="wrap prose">
          <p>
            In October 2023, I woke up and the ceiling fan above my bed was double. Over the next two years, my balance went,
            then my ability to drive, then a lot of other things I&apos;d never thought about. It took a year of doctors to
            get a name for it: Kelch-11, a rare disease with fewer than 150 confirmed cases in the world.
          </p>
          <p>My balance is worst at night, when the house is dark and I&apos;m tired.</p>
          <p>
            One night, at the end of a long day of projects, I was on the couch texting with some friends from town,
            putting off the trip upstairs. I told them I was about to go maneuver the ataxia obstacle course to get to bed.
          </p>
          <blockquote>“Could at least put it on a shirt and sell it on Etsy,” I wrote. I was only half joking.</blockquote>
          <p>
            &ldquo;Ataxia obstacle course&rdquo; was accurate. Nobody was going to wear it on a shirt. At home, we&apos;ve
            never called it ataxia anyway. We call it my wobbliness.
          </p>
          <p>
            I had lived through Livestrong and its yellow bracelets. Then I spent years designing shirts for my triathlon
            team, and after the marathon bombing, BostonStrong went on all of them.
          </p>
          <p className="pull">Wobbly. Strong.</p>
          <p>WobbleStrong. It fit.</p>

          <h2>Why shirts</h2>
          <p>
            Shirts have been part of this the whole way. My first triathlon was on Mother&apos;s Day, 2009, and I made my
            mom a shirt out of duct tape. Years later, after stumbling over nothing on a cruise ship, I joked that I
            needed a shirt that said NOT DRUNK. The cane eventually did that job. The shirts are more fun.
          </p>

          <h2>Why dad jokes</h2>
          <p>
            When someone asks how I&apos;m doing, I have three options. The whole saga. A dad joke. Or &ldquo;good,
            thanks.&rdquo; The dad joke is usually &ldquo;Still moving.&rdquo; I love dad jokes. Nobody else does.
          </p>
          <p>
            But when one of my kids walks in and says &ldquo;I&apos;m hungry,&rdquo; I know exactly how to answer. Three
            eye rolls. My wife&apos;s included.
          </p>

          <h2>Own your wobble</h2>
          <p>
            Everybody wobbles. We all hit bumps we didn&apos;t see coming. Mine are just easier to spot. The best thing you
            can do is keep moving. And a well-timed dad joke every now and then doesn&apos;t hurt.
          </p>
          <p>
            I didn&apos;t pick this disease. But I can choose what I do with it. A quarter of the profits from every shirt
            goes to the lab that found my answer, so it can find someone else&apos;s.
          </p>
          <p style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 32 }}>
            <Link href="/shop" className="btn btn-dark">Shop the first drop</Link>
            <Link href="/cause" className="btn btn-ghost">About the cause</Link>
          </p>
          <p className="muted small" style={{ marginTop: 32 }}>– Jonathan Dioli</p>
        </article>
      </section>
    </>
  );
}
