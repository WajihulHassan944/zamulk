"use client";

import { useEffect, useState } from "react";

/** Types each phrase, holds, erases, then moves to the next. Static first phrase when motion is reduced. */
export function useTypewriter(phrases: readonly string[], { type = 42, erase = 22, hold = 1700, paused = false } = {}) {
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const [back, setBack] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (paused || reduced) return;
    const full = phrases[i % phrases.length];
    const t = setTimeout(
      () => {
        if (!back && n < full.length) setN(n + 1);
        else if (!back) setBack(true);
        else if (n > 0) setN(n - 1);
        else {
          setBack(false);
          setI(i + 1);
        }
      },
      !back && n === full.length ? hold : back ? erase : type,
    );
    return () => clearTimeout(t);
  }, [i, n, back, paused, reduced, phrases, type, erase, hold]);

  return reduced ? phrases[0] : phrases[i % phrases.length].slice(0, n);
}

export function Typewriter({ phrases, className = "" }: { phrases: readonly string[]; className?: string }) {
  const text = useTypewriter(phrases);
  return (
    <span className={className} aria-label={phrases[0]}>
      <span aria-hidden="true">{text}</span>
      <span aria-hidden="true" className="type-caret" />
    </span>
  );
}
