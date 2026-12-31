"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const never = () => () => {};
/** For pages full of times like "Today, 9:15 AM": the server has another clock, so they are drawn once the browser has the page. */
export function InBrowser({ children }: { children: () => ReactNode }) {
  const there = useSyncExternalStore(never, () => true, () => false);
  return there ? children() : <div className="skeleton h-[600px] rounded-[16px]" role="status" aria-label="Opening" />;
}
