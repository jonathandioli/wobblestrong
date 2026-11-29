"use client";

import Link from "next/link";
import { useState } from "react";

/** The setup, then the punchline once they ask for it. */
export function JokeReveal({ setup, punchline, shirt }: { setup: string; punchline: string; shirt?: { href: string; name: string } }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="joke">
      <h1 className="joke-setup">{setup}</h1>
      {shown ? (
        <div aria-live="polite">
          <p className="joke-punchline">{punchline}</p>
          {shirt && (
            <Link href={shirt.href} className="joke-shirt">
              It&apos;s also a shirt: {shirt.name} →
            </Link>
          )}
        </div>
      ) : (
        <button className="btn btn-gold joke-tell" onClick={() => setShown(true)}>
          Tell me
        </button>
      )}
    </div>
  );
}
