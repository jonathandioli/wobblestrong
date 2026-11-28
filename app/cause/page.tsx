import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "The Cause", description: "25% of WobbleStrong profits fund rare disease research." };

// Before launch: confirm with Caleigh / Yale how they'd like the lab and the
// gift described, and how donations will be routed.
export default function Cause() {
  return (
    <>
      <section className="long-hero">
        <div className="wrap">
          <h1>
            25% of profits. One very good lab.
          </h1>
          <p>A quarter of every WobbleStrong profit goes to Caleigh Mandel-Brehm&apos;s lab at Yale, to help people still trying to find out what&apos;s wrong with them.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap prose">
          <div className="facts">
            <div className="fact"><strong>&lt;150</strong><span>confirmed Kelch-11 cases in the world</span></div>
            <div className="fact"><strong>2019</strong><span>the year a test at a bench in San Francisco found it</span></div>
            <div className="fact"><strong>25%</strong><span>of WobbleStrong profits go to the lab</span></div>
          </div>

          <h2>Why this lab</h2>
          <p>
            In 2019, at a bench in San Francisco, Caleigh Mandel-Brehm ran the test that found Kelch-11. Without that
            test, there&apos;s no diagnosis. No treatment. I&apos;d still be stumbling around in the dark.
          </p>
          <p>
            She has since moved to Yale to run her own lab, working on diseases almost nobody has heard of. Her team made
            a stem cell line from a donation I gave. We named it DZL, for my kids, and you pronounce it &ldquo;diesel,&rdquo; like
            the fuel that runs every workhorse truck on the road. If it&apos;s going to carry the research somewhere, it
            should be built for the long haul.
          </p>

          <h2>Why it matters</h2>
          <p>
            There are fewer than 150 confirmed cases of Kelch-11. I&apos;m sure there are a lot more people suffering
            without a diagnosis. If nobody had shared one man&apos;s video about his own case, I never would have found
            the doctors who helped me.
          </p>
          <blockquote>Somebody out there is looking for their own version of that video right now.</blockquote>

          <h2>How it works</h2>
          <p>
            Every shirt is printed when you order it. After the cost of the shirt, printing, and shipping, 25% of what&apos;s
            left goes to the lab.
          </p>
          <p style={{ marginTop: 32 }}>
            <Link href="/shop" className="btn btn-dark">Shop the first drop</Link>
          </p>
        </div>
      </section>
    </>
  );
}
