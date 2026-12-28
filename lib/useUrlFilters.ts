"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

/** Filters kept in the page address, so a filtered page can be shared and the back button works. Pass a constant as `none`. */
export function useUrlFilters<T extends Record<string, string>>(none: T): [T, (next: Partial<T>) => void] {
  const p = useSearchParams();
  const f = useMemo(() => Object.fromEntries(Object.keys(none).map((k) => [k, p.get(k) ?? none[k]])) as T, [p, none]);
  const set = (next: Partial<T>) => {
    const s = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...f, ...next })) if (v && v !== none[k]) s.set(k, v);
    window.history.replaceState(null, "", `${window.location.pathname}${s.size ? `?${s}` : ""}`);
  };
  return [f, set];
}
