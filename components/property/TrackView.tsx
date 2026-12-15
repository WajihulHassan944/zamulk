"use client";

import { useEffect } from "react";
import { shortlist } from "@/lib/shortlist";

/** Adds the open property to the visitor's "Recently viewed" list. */
export function TrackView({ id }: { id: string }) {
  useEffect(() => shortlist.viewed(id), [id]);
  return null;
}
