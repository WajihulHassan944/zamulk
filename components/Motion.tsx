"use client";

import { useEffect, useRef } from "react";

/**
 * Layout-level motion: flags html[data-scrolled] for the header and exposes --hero-sy
 * for the hero parallax. It never touches page content, so it cannot cause hydration mismatches.
 */
export function ScrollFlag() {
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-motion", "");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        root.toggleAttribute("data-scrolled", y > 8);
        if (!reduce && y < 900) root.style.setProperty("--hero-sy", `${y}px`);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}

/**
 * Page-level reveal driver. Render it once at the end of every page: as a sibling of the
 * page content it hydrates in the same pass, so adding .is-in never races hydration.
 * Reveals each [data-reveal] element once as it scrolls into view, including elements
 * that mount later (tabs, filtered lists) via a MutationObserver.
 * Keep data-reveal on elements whose className is static, or a re-render would drop .is-in.
 */
export function MotionRoot() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new WeakSet<Element>();
    const io =
      !reduce && "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              for (const e of entries) {
                if (e.isIntersecting) {
                  e.target.classList.add("is-in");
                  io?.unobserve(e.target);
                }
              }
            },
            { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
          )
        : undefined;

    const track = (scope: ParentNode) => {
      const found: Element[] = [];
      if (scope instanceof Element && scope.hasAttribute("data-reveal")) found.push(scope);
      scope.querySelectorAll("[data-reveal]").forEach((el) => found.push(el));
      for (const el of found) {
        if (seen.has(el) || el.classList.contains("is-in")) continue;
        seen.add(el);
        if (io) io.observe(el);
        else el.classList.add("is-in");
      }
    };
    track(document);

    const mo = new MutationObserver((records) => {
      for (const r of records) r.addedNodes.forEach((n) => n instanceof Element && track(n));
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io?.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}

/** Counts a number up from zero the first time it scrolls into view. Renders the final value on the server. */
export function CountUp({
  to,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 1600,
  className,
}: {
  to: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fmt = (v: number) =>
      prefix +
      v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) +
      suffix;

    el.textContent = fmt(0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t: number) => {
          const p = Math.min(1, (t - t0) / duration);
          const eased = 1 - Math.pow(1 - p, 4);
          el.textContent = fmt(to * eased);
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, decimals, prefix, suffix, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {to.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}
