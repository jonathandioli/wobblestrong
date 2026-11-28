"use client";

import { useEffect } from "react";

const BLOCKS = "p, li, h1, h2, h3, h4, blockquote, summary, dd, dt, figcaption, td, th";

/**
 * Triple-click selects a paragraph, but Chrome ends that selection at the start
 * of the *next* block. When the next block is a <details> (like the fit info on
 * product pages), copying then grabs the rest of the page. This trims a
 * triple-click selection to exactly the block that was clicked.
 */
export function TripleClickSelect() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.detail !== 3 || !(e.target instanceof Element)) return;
      if (e.target.closest("input, textarea, [contenteditable]")) return;
      const block = e.target.closest(BLOCKS);
      if (!block) return;
      const range = document.createRange();
      range.selectNodeContents(block);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
