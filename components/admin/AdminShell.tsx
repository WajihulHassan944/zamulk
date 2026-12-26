"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Building2, Gavel, House, LayoutGrid, Megaphone, Newspaper, Users } from "lucide-react";
import { DashShell, TopSearch } from "../dash/DashShell";
import { useAgents, useQueue } from "./data";

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const waiting = useQueue().filter((l) => l.status === "In review").length;
  const agents = useAgents().filter((a) => !a.verified).length;
  const main = [
    { href: "/admin", label: "Dashboard", icon: House },
    { href: "/admin/listings", label: "Listings", icon: LayoutGrid, count: waiting },
    { href: "/admin/agents", label: "Agents", icon: Users, count: agents },
  ];
  return (
    <DashShell
      home="/admin"
      groups={[
        { title: "Manage", links: main },
        {
          title: "On the site",
          links: [
            { href: "/projects", label: "Projects", icon: Building2 },
            { href: "/wanted", label: "Wanted", icon: Megaphone },
            { href: "/auction-room", label: "Auction room", icon: Gavel },
            { href: "/blog", label: "Blog", icon: Newspaper },
          ],
        },
      ]}
      bar={main}
      search={<TopSearch hint="Search listings, areas or sellers" onSearch={(q) => router.push(`/admin/listings${q ? `?q=${encodeURIComponent(q)}` : ""}`)} />}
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
