"use client";

import { useState } from "react";

// TODO: connect to an email tool (Kit, Mailchimp, Beehiiv, or Shopify Email).
export function Signup() {
  const [note, setNote] = useState<string | null>(null);
  return (
    <>
      <form
        className="signup"
        onSubmit={(e) => {
          e.preventDefault();
          setNote("Email signup isn't connected yet. Coming soon.");
        }}
      >
        <input type="email" required placeholder="you@example.com" aria-label="Email address" />
        <button className="btn btn-dark" type="submit">Notify me</button>
      </form>
      {note && <p className="form-note" role="status">{note}</p>}
    </>
  );
}
