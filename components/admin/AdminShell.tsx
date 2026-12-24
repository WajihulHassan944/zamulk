"use client";

import type { ReactNode } from "react";
import { House, LayoutGrid, Users } from "lucide-react";
import { DashShell } from "../dash/DashShell";
import { useQueue } from "./data";

export function AdminShell({ children }: { children: ReactNode }) {
  const waiting = useQueue().filter((l) => l.status === "In review").length;
  return (
    <DashShell
      home="/admin"
      nav={[
        { href: "/admin", label: "Dashboard", icon: House },
        { href: "/admin/listings", label: "Listings", icon: LayoutGrid, count: waiting },
        { href: "/admin/agents", label: "Agents", icon: Users },
      ]}
      notices={[
        { text: "A buyer reported a listing as already sold", ago: "18 min ago" },
        { text: "Capital Realtors asked to be verified", ago: "1 h ago" },
      ]}
      user={{ name: "Zamulk Admin", sub: "Zamulk team" }}
    >
      {children}
    </DashShell>
  );
}
