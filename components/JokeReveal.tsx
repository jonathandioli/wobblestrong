"use client";

import { useState } from "react";

/** The setup, then the punchline once they ask for it. */
export function JokeReveal({ setup, punchline }: { setup: string; punchline: string }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="joke">
      <h1 className="joke-setup">{setup}</h1>
      {shown ? (
        <p className="joke-punchline" aria-live="polite">{punchline}</p>
      ) : (
        <button className="btn btn-gold joke-tell" onClick={() => setShown(true)}>
          Tell me
        </button>
      )}
    </div>
  );
}
